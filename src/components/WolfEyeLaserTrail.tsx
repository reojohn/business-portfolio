import { useEffect } from 'react';
import fallback48 from '../assets/reo-dragon-cursor-48.png';
import fallback32 from '../assets/reo-dragon-cursor-32.png';

// A native cursor bitmap contains both the original 72px artwork and the
// straight laser. The OS/browser moves them together, independently of the
// portrait's WebGL frame rate; no DOM element follows the mouse.
const DIRECTIONS = 32;
const LENGTHS = [34, 72] as const;
const IDLE_DELAY = 65;
const RESET_MOTION_MS = 150;
const URL_BASE = `${import.meta.env.BASE_URL}assets/wolf-cursor/`;
const IDLE = `url("${URL_BASE}idle.png") 2 2, url("${fallback48}") 1 1, url("${fallback32}") 1 1, auto`;

type Point = { x: number; y: number; time: number };
type Velocity = { x: number; y: number };
type CursorFrame = { url: string; value: string; direction: number; length: number };

function makeFrame(direction: number, length: number): CursorFrame {
  // Mirror the offline bitmap geometry. Only transparent padding differs
  // across frames; the artwork's 72px size and click position stay fixed.
  const angle = direction * 2 * Math.PI / DIRECTIONS;
  const endX = 19.5 + LENGTHS[length] * Math.cos(angle);
  const endY = 49.5 + LENGTHS[length] * Math.sin(angle);
  const left = Math.floor(Math.min(0, 19.5 - 3, endX - 3));
  const top = Math.floor(Math.min(0, 49.5 - 3, endY - 3));
  const url = `${URL_BASE}beam-${direction}-${length}.png`;
  return { url, value: `url("${url}") ${2-left} ${2-top}, ${IDLE}`, direction, length };
}
const frames = Array.from({ length: DIRECTIONS * LENGTHS.length }, (_, i) => makeFrame(Math.floor(i / 2), i % 2));

export function wolfBeam(previous: Point, current: Point, velocity: Velocity) {
  const dx = current.x - previous.x, dy = current.y - previous.y;
  const dt = Math.max(4, current.time - previous.time);
  if (Math.hypot(dx, dy) < .35 || dt >= RESET_MOTION_MS) return null;
  const rawX = dx / dt, rawY = dy / dt;
  const reversed = velocity.x * rawX + velocity.y * rawY < 0;
  const first = Math.hypot(velocity.x, velocity.y) < .001;
  const mix = reversed || first ? 1 : 1 - Math.exp(-dt / 24);
  const x = velocity.x + (rawX - velocity.x) * mix;
  const y = velocity.y + (rawY - velocity.y) * mix;
  const angle = Math.atan2(-y, -x);
  const direction = (Math.round(angle * DIRECTIONS / (2 * Math.PI)) + DIRECTIONS) % DIRECTIONS;
  return { velocity: { x, y }, direction, speed: Math.hypot(x, y) };
}

const nativeTargets = [
  'dialog[open]', 'button:disabled', 'input:disabled', '[aria-disabled="true"]',
  'textarea', 'select', 'input:not([type])', 'input[type="text"]',
  'input[type="search"]', 'input[type="email"]', 'input[type="password"]',
  'input[type="url"]', 'input[type="tel"]', 'input[type="number"]',
  'input[type="range"]', '.reo-scrubber input',
  '[contenteditable]:not([contenteditable="false"])', '.work-concave-stage[data-dragging="true"]',
].join(',');
type StyledElement = HTMLElement | SVGElement;
function cursorTarget(target: EventTarget | null): StyledElement | null {
  if (!(target instanceof HTMLElement || target instanceof SVGElement)) return null;
  if (target.closest(nativeTargets)) return null;
  if (target.closest('.work-concave-stage') && !target.closest('.work-concave-panel')) return null;
  return target;
}

function installWolfTrail() {
  const ready = new Set<number>();
  const images = new Map<number, HTMLImageElement>();
  let disposed = false, hover: StyledElement | null = null, styled: StyledElement | null = null;
  let oldStyle = '', oldPriority = '', applied = -1, wanted = -1;
  let latest: Point | null = null, previous: Point | null = null;
  let velocity: Velocity = { x: 0, y: 0 };
  let raf = 0, idleTimer = 0, warmTimer = 0, lastMotion = 0;
  let lastFrameChange = -Infinity;

  // Only the single hovered DOM node is changed, not the entire document's
  // inherited cursor styles. Native pointer movement doesn't depend on this.
  const restore = () => {
    if (styled) {
      if (oldStyle) styled.style.setProperty('cursor', oldStyle, oldPriority);
      else styled.style.removeProperty('cursor');
    }
    styled = null; applied = -1; oldStyle = oldPriority = '';
  };
  const apply = () => {
    if (disposed || !hover || wanted < 0 || !ready.has(wanted) || !hover.isConnected) return;
    if (styled === hover && applied === wanted) return;
    if (styled !== hover) {
      restore();
      styled = hover;
      oldStyle = styled.style.getPropertyValue('cursor');
      oldPriority = styled.style.getPropertyPriority('cursor');
    }
    styled.style.setProperty('cursor', frames[wanted].value, 'important');
    applied = wanted;
  };
  const load = (index: number, urgent = false) => {
    if (disposed || images.has(index) || !frames[index]) return;
    const img = new Image();
    img.decoding = 'async';
    img.fetchPriority = urgent ? 'high' : 'low';
    images.set(index, img);
    img.onload = () => {
      const loaded = () => {
        if (disposed) return;
        ready.add(index);
        if (index === wanted) apply();
      };
      if (typeof img.decode === 'function') img.decode().then(loaded, loaded);
      else loaded();
    };
    img.src = frames[index].url;
  };
  // Warm only a couple of images per task after the first movement; also
  // fetch the requested direction and its neighbors immediately as needed.
  let warmIndex = 0;
  const warm = () => {
    warmTimer = 0;
    if (disposed || document.hidden) return;
    for (let n = 0; n < 2 && warmIndex < frames.length; n++, warmIndex++) load(warmIndex);
    if (warmIndex < frames.length) warmTimer = window.setTimeout(warm, 100);
  };

  const stop = () => {
    if (raf) window.cancelAnimationFrame(raf);
    if (idleTimer) window.clearTimeout(idleTimer);
    raf = idleTimer = 0;
    latest = previous = null; velocity = { x: 0, y: 0 };
    wanted = -1; lastFrameChange = -Infinity;
    restore();
  };
  const idle = () => {
    idleTimer = 0;
    const remaining = IDLE_DELAY - (performance.now() - lastMotion);
    if (remaining > 0) idleTimer = window.setTimeout(idle, remaining);
    else stop();
  };
  const draw = (now: number) => {
    raf = 0;
    const point = latest; latest = null;
    if (!point || !hover) return;
    if (previous) {
      const result = wolfBeam(previous, point, velocity);
      if (result) {
        velocity = result.velocity;
        // Hysteresis prevents rapid toggling near the speed boundary.
        const long = wanted >= 0 && wanted % 2 === 1;
        const length = result.speed > (long ? .47 : .72) ? 1 : 0;
        const next = result.direction * 2 + length;
        // Native pointer position always updates at OS speed. Limit only
        // the bitmap's direction changes to approximately 30Hz.
        if (wanted < 0 || now - lastFrameChange >= 28 || next === wanted) {
          if (next !== wanted) {
            wanted = next; lastFrameChange = now;
            load(next, true);
            load(((result.direction + 1) % DIRECTIONS) * 2 + length);
            load(((result.direction + DIRECTIONS - 1) % DIRECTIONS) * 2 + length);
            load(result.direction * 2 + (1-length));
          }
          apply();
        }
      } else if (point.time - previous.time >= RESET_MOTION_MS) { stop(); }
    }
    previous = point;
  };
  let lastTarget: EventTarget | null = null;
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.buttons || document.hidden) { stop(); hover = null; lastTarget = null; return; }
    if (e.target !== lastTarget) {
      lastTarget = e.target;
      const target = cursorTarget(e.target);
      if (target !== hover) {
        restore(); hover = target;
        if (!hover) { stop(); return; }
      }
    }
    if (!hover) return;
    const point = { x: e.clientX, y: e.clientY, time: performance.now() };
    if ((latest || previous)?.x === point.x && (latest || previous)?.y === point.y) return;
    if (!warmTimer && warmIndex < frames.length) warmTimer = window.setTimeout(warm, 1500);
    lastMotion = point.time;
    if (!idleTimer) idleTimer = window.setTimeout(idle, IDLE_DELAY);
    if (!previous) { previous = point; return; }
    latest = point;
    if (!raf) raf = window.requestAnimationFrame(draw);
  };
  const onOut = (e: PointerEvent) => {
    if (!e.relatedTarget || e.target === styled) { restore(); hover = null; lastTarget = null; }
    if (!e.relatedTarget) stop();
  };
  const onDown = () => { stop(); hover = null; lastTarget = null; };
  const onVisibility = () => { if (document.hidden) { onDown(); if (warmTimer) window.clearTimeout(warmTimer); warmTimer = 0; } };
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerout', onOut, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('pointercancel', onDown, { passive: true });
  window.addEventListener('blur', onDown);
  document.addEventListener('visibilitychange', onVisibility);
  // No scroll handler, software pointer overlay or display/visibility swap.
  return () => {
    disposed = true; stop();
    if (warmTimer) window.clearTimeout(warmTimer);
    images.forEach(img => { img.onload = null; });
    images.clear(); ready.clear();
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerout', onOut);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointercancel', onDown);
    window.removeEventListener('blur', onDown);
    document.removeEventListener('visibilitychange', onVisibility);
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
    sync(); enabled.addEventListener('change', sync);
    return () => { enabled.removeEventListener('change', sync); dispose?.(); };
  }, []);
  return null;
}
