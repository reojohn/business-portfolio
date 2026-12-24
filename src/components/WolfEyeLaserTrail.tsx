import { useEffect } from 'react';
import fallback48 from '../assets/reo-dragon-cursor-48.png';
import fallback32 from '../assets/reo-dragon-cursor-32.png';

// A native cursor bitmap contains both the original 72px artwork and the
// straight laser. The OS/browser moves them together, independently of the
// portrait's WebGL frame rate; no DOM element follows the mouse.
const DIRECTIONS = 32;
const LENGTHS = [34, 72] as const;
const IDLE_DELAY = 65;
const BASE_COUNT = DIRECTIONS * LENGTHS.length;
const FADE_STAGES = 4; // 72%, 44%, 21%, 7% beam opacity only
const FADE_STEP_MS = 38;
const FADE_PREP_LEAD = 35;
// Wheel events arrive in bursts; retain the beam through momentum scrolling.
const SCROLL_IDLE_DELAY = 180;
const RESET_MOTION_MS = 150;
const URL_BASE = `${import.meta.env.BASE_URL}assets/wolf-cursor/`;
const IDLE_LIST = `url("${URL_BASE}idle.png") 2 2, url("${fallback48}") 1 1, url("${fallback32}") 1 1`;

type Point = { x: number; y: number; time: number };
type Velocity = { x: number; y: number };
type CursorFrame = { url: string; imageList: string; value: string; direction: number; length: number };

function makeFrame(direction: number, length: number, fade = -1): CursorFrame {
  // Mirror the offline bitmap geometry. Only transparent padding differs
  // across frames; the artwork's 72px size and click position stay fixed.
  const angle = direction * 2 * Math.PI / DIRECTIONS;
  const endX = 19.5 + LENGTHS[length] * Math.cos(angle);
  const endY = 49.5 + LENGTHS[length] * Math.sin(angle);
  const left = Math.floor(Math.min(0, 19.5 - 3, endX - 3));
  const top = Math.floor(Math.min(0, 49.5 - 3, endY - 3));
  const url = fade < 0 ? `${URL_BASE}beam-${direction}-${length}.png` : `${URL_BASE}fade-${direction}-${length}-${fade}.png`;
  const imageList = `url("${url}") ${2-left} ${2-top}, ${IDLE_LIST}`;
  return { url, imageList, value: `${imageList}, auto`, direction, length };
}
const frames = [
  ...Array.from({ length: BASE_COUNT }, (_, i) => makeFrame(Math.floor(i / 2), i % 2)),
  ...Array.from({ length: BASE_COUNT * FADE_STAGES }, (_, i) => {
    const base = Math.floor(i / FADE_STAGES);
    return makeFrame(Math.floor(base / 2), base % 2, i % FADE_STAGES);
  }),
];
const fadeIndex = (base: number, stage: number) => BASE_COUNT + base * FADE_STAGES + stage;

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
  const failed = new Set<number>();
  let disposed = false, hover: StyledElement | null = null, styled: StyledElement | null = null;
  let oldStyle = '', oldPriority = '', applied = -1, wanted = -1;
  let latest: Point | null = null, previous: Point | null = null;
  let velocity: Velocity = { x: 0, y: 0 };
  let raf = 0, idleTimer = 0, warmTimer = 0, lastMotion = 0;
  let lastFrameChange = -Infinity;
  let fadeBase = -1, fadePrepBase = -1, fadeStage = -1, fading = false;
  let fadeTimer = 0, fadeStarted = 0, fadeInFlight = 0;
  let lastMouseX = NaN, lastMouseY = NaN;
  const root = document.documentElement;
  let scrolling = false, scrollApplied = -1;
  let rootModified = false, rootOldValue = '', rootOldPriority = '';
  const restoreScroll = () => {
    if (rootModified) {
      if (rootOldValue) root.style.setProperty('--reo-dragon-cursor', rootOldValue, rootOldPriority);
      else root.style.removeProperty('--reo-dragon-cursor');
    }
    rootModified = false; scrollApplied = -1;
    rootOldValue = rootOldPriority = '';
  };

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
    if (disposed || wanted < 0 || !ready.has(wanted)) return;
    if (scrolling) {
      // During a scroll the element beneath the pointer changes without
      // mouse movement. Reuse the existing native-cursor CSS variable, but
      // change it ONLY on direction/start/end, never on each scroll frame.
      if (scrollApplied === wanted) return;
      if (!rootModified) {
        rootOldValue = root.style.getPropertyValue('--reo-dragon-cursor');
        rootOldPriority = root.style.getPropertyPriority('--reo-dragon-cursor');
        rootModified = true;
      }
      root.style.setProperty('--reo-dragon-cursor', frames[wanted].imageList);
      scrollApplied = wanted;
      return;
    }
    if (!hover || !hover.isConnected) return;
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
    if (disposed || images.has(index) || failed.has(index) || !frames[index]) return;
    const isFade = index >= BASE_COUNT;
    if (isFade && fadeInFlight >= 2) return;
    if (isFade) fadeInFlight++;
    const img = new Image();
    img.decoding = 'async';
    img.fetchPriority = urgent && !isFade ? 'high' : 'low';
    images.set(index, img);
    let finished = false;
    const finish = (ok: boolean) => {
      if (disposed || finished) return;
      finished = true;
      if (isFade) fadeInFlight--;
      if (ok) {
        ready.add(index);
        if (index === wanted) apply();
      } else failed.add(index);
      if (isFade) {
        if (fading) showFade();
        pumpFade();
      }
    };
    img.onload = () => {
      if (typeof img.decode === 'function') img.decode().then(() => finish(true), () => finish(true));
      else finish(true);
    };
    img.onerror = () => finish(false);
    img.src = frames[index].url;
  };
  // Decode only the last active direction's fade frames when motion
  // goes quiet, never prefetch the whole fade bank on page load.
  function pumpFade() {
    if (disposed || fadePrepBase < 0) return;
    for (let stage = 0; stage < FADE_STAGES && fadeInFlight < 2; stage++) {
      const i = fadeIndex(fadePrepBase, stage);
      load(i);
    }
  }
  const prepareFade = (base: number) => {
    if (base < 0 || base >= BASE_COUNT) return;
    fadePrepBase = base;
    pumpFade();
  };
  const cancelFade = () => {
    if (fadeTimer) window.clearTimeout(fadeTimer);
    fadeTimer = 0; fading = false;
    fadeBase = fadePrepBase = fadeStage = -1;
  };
  const resumeFade = () => {
    const base = fadeBase;
    cancelFade();
    if (base >= 0) {
      wanted = base;
      lastFrameChange = -Infinity;
      apply();
    }
  };
  function showFade() {
    if (!fading || fadeBase < 0) return;
    const elapsed = performance.now() - fadeStarted;
    const target = Math.min(FADE_STAGES - 1, Math.floor(elapsed / FADE_STEP_MS));
    // Skip missing frames rather than switching to a blank/idle cursor or
    // brightening the beam mid-fade. The wolf stays byte-aligned.
    for (let stage = target; stage > fadeStage; stage--) {
      const index = fadeIndex(fadeBase, stage);
      if (ready.has(index)) {
        fadeStage = stage; wanted = index; apply();
        break;
      }
    }
  }
  // Warm only a couple of images per task after the first movement; also
  // fetch the requested direction and its neighbors immediately as needed.
  let warmIndex = 0;
  const warm = () => {
    warmTimer = 0;
    if (disposed || document.hidden) return;
    for (let n = 0; n < 2 && warmIndex < BASE_COUNT; n++, warmIndex++) load(warmIndex);
    if (warmIndex < BASE_COUNT) warmTimer = window.setTimeout(warm, 100);
  };

  const stop = () => {
    cancelFade();
    if (raf) window.cancelAnimationFrame(raf);
    if (idleTimer) window.clearTimeout(idleTimer);
    raf = idleTimer = 0;
    latest = previous = null; velocity = { x: 0, y: 0 };
    wanted = -1; lastFrameChange = -Infinity;
    scrolling = false;
    restoreScroll(); restore();
  };
  const displayedBase = () => scrolling ? scrollApplied : applied;
  const fadeTick = () => {
    fadeTimer = 0;
    if (!fading) return;
    const elapsed = performance.now() - fadeStarted;
    if (elapsed >= FADE_STAGES * FADE_STEP_MS) { stop(); return; }
    showFade();
    // One timeout per opacity stage, no continuous animation loop.
    fadeTimer = window.setTimeout(fadeTick, FADE_STEP_MS - (elapsed % FADE_STEP_MS));
  };
  const startFade = () => {
    const base = displayedBase();
    if (base < 0 || base >= BASE_COUNT) { stop(); return; }
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0; latest = null;
    fading = true; fadeBase = base; fadeStage = -1;
    wanted = base; fadeStarted = performance.now();
    prepareFade(base);
    fadeTick();
  };
  const scheduleIdle = () => {
    if (!idleTimer) idleTimer = window.setTimeout(idle,
      Math.max(1, (scrolling ? SCROLL_IDLE_DELAY : IDLE_DELAY) - FADE_PREP_LEAD));
  };
  const idle = () => {
    idleTimer = 0;
    const remaining = (scrolling ? SCROLL_IDLE_DELAY : IDLE_DELAY) - (performance.now() - lastMotion);
    if (remaining <= 0) { startFade(); return; }
    if (remaining <= FADE_PREP_LEAD) {
      prepareFade(displayedBase());
      idleTimer = window.setTimeout(idle, remaining);
    } else idleTimer = window.setTimeout(idle, remaining - FADE_PREP_LEAD);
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
    const moved = e.clientX !== lastMouseX || e.clientY !== lastMouseY;
    lastMouseX = e.clientX; lastMouseY = e.clientY;
    // Ignore synthetic pointer events during active wheel scrolling. Once
    // the scroll has entered its fade, a real mouse move can interrupt it.
    if (scrolling) {
      if (!fading || !moved) return;
      const base = fadeBase;
      stop(); hover = null; lastTarget = null;
      wanted = base;
    }
    if (e.target !== lastTarget) {
      lastTarget = e.target;
      const target = cursorTarget(e.target);
      if (target !== hover) {
        restore(); hover = target;
        if (!hover) { stop(); return; }
        apply();
      }
    }
    if (!hover) return;
    const point = { x: e.clientX, y: e.clientY, time: performance.now() };
    if (!moved || ((latest || previous)?.x === point.x && (latest || previous)?.y === point.y)) return;
    if (fading) resumeFade();
    else fadePrepBase = -1; // stop queuing opacity images when moving again
    if (previous && point.time - previous.time >= RESET_MOTION_MS) {
      previous = null; velocity = { x: 0, y: 0 }; lastFrameChange = -Infinity;
    }
    if (!warmTimer && warmIndex < BASE_COUNT) warmTimer = window.setTimeout(warm, 1500);
    lastMotion = point.time;
    scheduleIdle();
    if (!previous) { previous = point; return; }
    latest = point;
    if (!raf) raf = window.requestAnimationFrame(draw);
  };
  const onWheel = (e: WheelEvent) => {
    if (document.hidden || e.ctrlKey || e.metaKey || e.buttons || (!e.deltaX && !e.deltaY)) return;
    // Vertical scrolling uses an upward/downward beam; choose the dominant
    // axis for trackpads so small diagonal noise cannot cause flickering.
    const direction = Math.abs(e.deltaY) >= Math.abs(e.deltaX)
      ? (e.deltaY > 0 ? 24 : 8)
      : (e.deltaX > 0 ? 16 : 0);
    const next = direction * 2 + 1;
    if (fading) cancelFade();
    else fadePrepBase = -1;
    if (Number.isFinite(e.clientX) && Number.isFinite(e.clientY)) {
      lastMouseX = e.clientX; lastMouseY = e.clientY;
    }
    if (!scrolling) {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0; latest = previous = null;
      velocity = { x: 0, y: 0 };
      restore();
      hover = null; lastTarget = null;
      scrolling = true;
    }
    lastMotion = performance.now();
    scheduleIdle();
    wanted = next;
    load(next, true);
    apply();
  };
  const onScroll = () => {
    // Extend the existing timeout for inertia/smooth scrolling. No hit-test,
    // layout measurement, or cursor write on scroll frames.
    if (scrolling && !document.hidden) {
      if (fading) resumeFade();
      else fadePrepBase = -1;
      lastMotion = performance.now();
      scheduleIdle();
    }
  };
  const onOut = (e: PointerEvent) => {
    if (scrolling) {
      // The page moves under the cursor and can remove hovered elements.
      // Only stop here for a real viewport exit.
      if (!e.relatedTarget && (e.clientX <= 0 || e.clientY <= 0 ||
        e.clientX >= window.innerWidth || e.clientY >= window.innerHeight)) stop();
      return;
    }
    if (!e.relatedTarget || e.target === styled) { restore(); hover = null; lastTarget = null; }
    if (!e.relatedTarget) stop();
  };
  const onDown = () => { stop(); hover = null; lastTarget = null; lastMouseX = lastMouseY = NaN; };
  const onVisibility = () => { if (document.hidden) { onDown(); if (warmTimer) window.clearTimeout(warmTimer); warmTimer = 0; } };
  // Preload the two vertical scroll frames: no network delay on the first
  // wheel gesture, even if the pointer hasn't moved yet.
  load(24 * 2 + 1); load(8 * 2 + 1);
  window.addEventListener('wheel', onWheel, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true, capture: true });
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerout', onOut, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('pointercancel', onDown, { passive: true });
  window.addEventListener('blur', onDown);
  document.addEventListener('visibilitychange', onVisibility);
  // No software pointer overlay or display/visibility swap.
  return () => {
    disposed = true; stop();
    if (warmTimer) window.clearTimeout(warmTimer);
    images.forEach(img => { img.onload = img.onerror = null; });
    images.clear(); ready.clear(); failed.clear();
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('scroll', onScroll, true);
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
