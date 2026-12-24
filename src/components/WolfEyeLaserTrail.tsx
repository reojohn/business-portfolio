import { useEffect } from 'react';
import cursorArtwork from '../assets/reo-dragon-cursor-overlay-144.png';

// Use the larger 72px display size with freshly rasterized 2x artwork.
// The original approved 48px artwork has its click tip at (1,1) and eye
// at (13,33). Scale both together; the beam always shares the same layer.
const CURSOR_SIZE = 72;
const ARTWORK_PIXELS = 144;
const SCALE = CURSOR_SIZE / 48;
const HOTSPOT = 1 * SCALE;
const EYE_X = (13 - 1) * SCALE;
const EYE_Y = (33 - 1) * SCALE;
const MAX_LENGTH = 100;
const IDLE_DELAY = 52;
const RESET_MOTION_MS = 150;

type Point = { x: number; y: number; time: number };
type Velocity = { x: number; y: number };

/**
 * A single straight beam aimed backward along the smoothed movement vector.
 * The anchor never depends on the previous pointer position.
 */
export function wolfBeam(previous: Point, current: Point, velocity: Velocity) {
  const dx = current.x - previous.x;
  const dy = current.y - previous.y;
  const dt = Math.max(4, current.time - previous.time);
  const moved = Math.hypot(dx, dy);
  if (moved < .35 || dt >= RESET_MOTION_MS) return null;

  const rawX = dx / dt;
  const rawY = dy / dt;
  // Smooth small changes, but never point the tail in front of the cursor
  // after a sharp reversal.
  const reversed = velocity.x * rawX + velocity.y * rawY < 0;
  const first = Math.hypot(velocity.x, velocity.y) < .001;
  const mix = reversed || first ? 1 : 1 - Math.exp(-dt / 24);
  const x = velocity.x + (rawX - velocity.x) * mix;
  const y = velocity.y + (rawY - velocity.y) * mix;
  const speed = Math.hypot(x, y);
  return {
    velocity: { x, y },
    angle: Math.atan2(-y, -x),
    length: Math.min(MAX_LENGTH, 12 + speed * 65),
  };
}

function installWolfTrail() {
  const root = document.documentElement;
  const layer = document.createElement('div');
  layer.className = 'reo-wolf-cursor';
  layer.setAttribute('aria-hidden', 'true');
  layer.style.setProperty('--reo-wolf-size', `${CURSOR_SIZE}px`);
  layer.style.setProperty('--reo-wolf-hotspot', `${HOTSPOT}px`);

  const art = document.createElement('img');
  art.className = 'reo-wolf-cursor-art';
  art.alt = '';
  art.draggable = false;
  art.width = CURSOR_SIZE;
  art.height = CURSOR_SIZE;
  art.src = cursorArtwork;

  const beam = document.createElement('span');
  beam.className = 'reo-wolf-cursor-beam';
  beam.style.left = `${EYE_X}px`;
  beam.style.top = `${EYE_Y}px`;

  // One composited group for BOTH the image and its laser. They cannot
  // be rendered at different mouse coordinates, even during fast swipes.
  layer.append(art, beam);
  document.body.appendChild(layer);

  let lastTarget: Element | null = null;
  let eligible = false;
  let previous: Point | null = null;
  let velocity: Velocity = { x: 0, y: 0 };
  let idleTimer = 0;
  let beamFrame = 0;
  let pendingPoint: Point | null = null;
  let lastMotion = 0;
  let beamOn = false;
  let visible = false;
  let lastX = NaN;
  let lastY = NaN;

  const stopBeam = () => {
    if (idleTimer) window.clearTimeout(idleTimer);
    if (beamFrame) window.cancelAnimationFrame(beamFrame);
    idleTimer = 0;
    beamFrame = 0;
    pendingPoint = null;
    previous = null;
    velocity = { x: 0, y: 0 };
    if (beamOn) {
      beam.classList.remove('reo-wolf-cursor-beam--on');
      beamOn = false;
    }
  };

  const hide = () => {
    stopBeam();
    if (visible) {
      layer.classList.remove('reo-wolf-cursor--visible');
      root.classList.remove('reo-wolf-cursor-active');
      visible = false;
    }
    lastX = lastY = NaN;
    lastTarget = null;
    eligible = false;
  };

  // Match the site's existing native cursor exceptions without asking the
  // browser to synchronously compute styles during pointer movement.
  const nativeTargets = [
    'dialog[open]', 'button:disabled', 'input:disabled',
    '[aria-disabled="true"]', 'textarea', 'select', 'input:not([type])',
    'input[type="text"]', 'input[type="search"]', 'input[type="email"]',
    'input[type="password"]', 'input[type="url"]', 'input[type="tel"]',
    'input[type="number"]', 'input[type="range"]', '.reo-scrubber input',
    '[contenteditable]:not([contenteditable="false"])',
    '.work-concave-stage[data-dragging="true"]',
  ].join(',');
  const isCustomCursor = (target: Element) => {
    if (target.closest(nativeTargets)) return false;
    return !target.closest('.work-concave-stage') ||
      !!target.closest('.work-concave-panel');
  };

  // A single idle timer, shared by the entire burst of movement. Continued
  // movement updates a timestamp rather than recreating the timer each time.
  const checkIdle = () => {
    idleTimer = 0;
    const remaining = IDLE_DELAY - (performance.now() - lastMotion);
    if (remaining > 0) idleTimer = window.setTimeout(checkIdle, remaining);
    else stopBeam();
  };

  // The artwork moves immediately in the event handler. Only the beam's
  // direction and length are coalesced into at most one update per frame.
  const drawBeam = () => {
    beamFrame = 0;
    const current = pendingPoint;
    pendingPoint = null;
    if (!current || !visible) return;
    if (previous) {
      const result = wolfBeam(previous, current, velocity);
      if (result) {
        velocity = result.velocity;
        beam.style.transform = `rotate(${result.angle}rad) scaleX(${result.length / MAX_LENGTH})`;
        if (!beamOn) {
          beam.classList.add('reo-wolf-cursor-beam--on');
          beamOn = true;
        }
        if (!idleTimer) idleTimer = window.setTimeout(checkIdle, IDLE_DELAY);
      } else if (current.time - previous.time >= RESET_MOTION_MS) {
        stopBeam();
      }
    }
    previous = current;
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || document.hidden ||
        !art.complete || art.naturalWidth !== ARTWORK_PIXELS) {
      hide();
      return;
    }
    const target = event.target instanceof Element ? event.target : null;
    if (!target) { hide(); return; }

    // Scrolling or replacing a DOM node can dispatch events at the same
    // client coordinates. Never reset a visible cursor for these events.
    const moved = event.clientX !== lastX || event.clientY !== lastY;
    if (visible && !moved && !event.buttons) return;

    // Recheck native interaction states on held-button moves (dragging
    // can change the stage's data attribute without replacing its node).
    if (target !== lastTarget || event.buttons) {
      lastTarget = target;
      eligible = isCustomCursor(target);
    }
    if (!eligible) { if (visible) hide(); return; }

    if (moved || !visible) {
      lastX = event.clientX;
      lastY = event.clientY;
      layer.style.transform = `translate3d(${lastX}px,${lastY}px,0)`;
    }
    if (!visible) {
      layer.classList.add('reo-wolf-cursor--visible');
      root.classList.add('reo-wolf-cursor-active');
      visible = true;
    }

    if (event.buttons) {
      // Keep the wolf visible for ordinary clicks; stop its old beam.
      stopBeam();
      return;
    }
    if (!moved) return;
    const current = { x: lastX, y: lastY, time: performance.now() };
    lastMotion = current.time;
    if (!previous) {
      previous = current;
      return;
    }
    pendingPoint = current;
    if (!beamFrame) beamFrame = window.requestAnimationFrame(drawBeam);
  };

  const onDown = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') { hide(); return; }
    stopBeam();
    lastTarget = null;
  };
  const onUp = () => { lastTarget = null; };
  const onLeave = () => hide();
  const onVisibility = () => { if (document.hidden) hide(); };
  const onFocus = (event: FocusEvent) => {
    if (event.target instanceof Element && event.target.closest('dialog[open]')) hide();
  };

  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('pointerup', onUp, { passive: true });
  window.addEventListener('pointercancel', hide, { passive: true });
  root.addEventListener('pointerleave', onLeave, { passive: true });
  window.addEventListener('blur', hide);
  // The fixed viewport layer needs no scroll listener: scrolling never
  // changes the pointer coordinates or forces a native/overlay handoff.
  document.addEventListener('visibilitychange', onVisibility);
  document.addEventListener('focusin', onFocus);
  art.addEventListener('error', hide);

  return () => {
    hide();
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', hide);
    root.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('blur', hide);
    document.removeEventListener('visibilitychange', onVisibility);
    document.removeEventListener('focusin', onFocus);
    art.removeEventListener('error', hide);
    layer.remove();
  };
}

export default function WolfEyeLaserTrail() {
  useEffect(() => {
    const enabled = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let dispose: (() => void) | null = null;
    const sync = () => {
      if (enabled.matches && !dispose) dispose = installWolfTrail();
      else if (!enabled.matches && dispose) { dispose(); dispose = null; }
    };
    sync();
    enabled.addEventListener('change', sync);
    return () => { enabled.removeEventListener('change', sync); dispose?.(); };
  }, []);
  return null;
}
