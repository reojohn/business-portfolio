import { useEffect } from 'react';

// The native artwork is already 72×72, and the native click hotspot is
// (2,2). The local canvas origin is the same eye, not a lagged mouse point.
const CURSOR_SIZE = 72;
const HOTSPOT = 2;
const EYE_ART_X = 19.5;
const EYE_ART_Y = 49.5;
const EYE_X = EYE_ART_X - HOTSPOT;
const EYE_Y = EYE_ART_Y - HOTSPOT;
const SURFACE = 224;
const CENTER = SURFACE / 2;
const TRAIL_LENGTH = 100;
const TRAIL_AGE = 155;
const MAX_SAMPLES = 28;
const IDLE_DELAY = 65;
const SCROLL_IDLE_DELAY = 180;
const FADE_MS = 150;
const ACTIVE_CLASS = 'reo-wolf-hybrid-active';
const ART_URL = `${import.meta.env.BASE_URL}assets/wolf-cursor/idle.png`;

type Point = { x: number; y: number; time: number };
type TrailPoint = Point & { distance: number };
type Mode = 'idle' | 'mouse' | 'scroll';
const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

const NATIVE_TARGETS = [
  'dialog[open]', 'button:disabled', 'input:disabled', '[aria-disabled="true"]',
  'textarea', 'select', 'input:not([type])', 'input[type="text"]',
  'input[type="search"]', 'input[type="email"]', 'input[type="password"]',
  'input[type="url"]', 'input[type="tel"]', 'input[type="number"]',
  'input[type="range"]', '.reo-scrubber input', '[contenteditable]:not([contenteditable="false"])',
  '.work-concave-stage[data-dragging="true"]', 'iframe', 'video[controls]',
].join(',');

function eligible(target: EventTarget | null) {
  if (!(target instanceof Element) || target.closest(NATIVE_TARGETS)) return false;
  return !target.closest('.work-concave-stage') || !!target.closest('.work-concave-panel');
}

// Actual recent input points, bounded by age and traveled distance. The
// head always belongs to the current eye, including the final curve join.
export function buildHybridWolfPath(samples: readonly Point[], now: number, light = false): TrailPoint[] {
  if (samples.length < 2) return [];
  const head = samples[samples.length - 1];
  const path: TrailPoint[] = [{ ...head, distance: 0 }];
  let previous = head, traveled = 0;
  for (let i = samples.length - 2; i >= 0; i--) {
    const point = samples[i], segment = distance(previous, point);
    if (segment < .01) continue;
    const available = Math.min(1, (TRAIL_LENGTH - traveled) / segment);
    const interval = previous.time - point.time;
    const ageLimit = point.time < now - TRAIL_AGE && interval > 0
      ? Math.max(0, (previous.time - (now - TRAIL_AGE)) / interval) : 1;
    const portion = Math.min(available, ageLimit);
    if (portion <= 0) break;
    traveled += segment * portion;
    path.push({
      x: previous.x + (point.x - previous.x) * portion,
      y: previous.y + (point.y - previous.y) * portion,
      time: previous.time + (point.time - previous.time) * portion,
      distance: traveled,
    });
    if (portion < 1 || traveled >= TRAIL_LENGTH) break;
    previous = point;
  }
  if (!light || path.length <= 14) return path;
  // Under frame pressure keep the head/tail and regularly sampled direction
  // changes instead of doing more strokes per frame. No positional easing.
  const reduced: TrailPoint[] = [path[0]];
  const stride = (path.length - 1) / 13;
  for (let i = 1; i < 13; i++) reduced.push(path[Math.round(i * stride)]);
  reduced.push(path[path.length - 1]);
  return reduced;
}

// Bounded cubic tangents preserve the zigzag samples and avoid big hooks
// when the pointer reverses abruptly.
function controls(path: readonly TrailPoint[], index: number) {
  const a = path[Math.max(0, index - 1)], b = path[index];
  const c = path[index + 1], d = path[Math.min(path.length - 1, index + 2)];
  const bound = distance(b, c) * .30;
  const tangent = (p: Point, q: Point) => {
    const x = (q.x - p.x) / 6, y = (q.y - p.y) / 6;
    const k = Math.min(1, bound / Math.max(.001, Math.hypot(x, y)));
    return [x * k, y * k] as const;
  };
  const t0 = tangent(a, c), t1 = tangent(b, d);
  return [b.x + t0[0], b.y + t0[1], c.x - t1[0], c.y - t1[1]] as const;
}

function installHybridWolf() {
  const root = document.documentElement;
  const layer = document.createElement('div');
  const art = document.createElement('img');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
  if (!ctx) return () => {};
  layer.setAttribute('aria-hidden', 'true');
  layer.className = 'reo-wolf-hybrid-layer';
  Object.assign(layer.style, {
    position: 'fixed', left: '0', top: '0', width: `${SURFACE}px`, height: `${SURFACE}px`,
    zIndex: '2147483647', pointerEvents: 'none', userSelect: 'none', visibility: 'hidden',
    overflow: 'hidden', contain: 'layout paint style', willChange: 'transform',
  });
  art.alt = '';
  art.draggable = false;
  art.width = art.height = CURSOR_SIZE;
  Object.assign(art.style, {
    position: 'absolute', left: `${CENTER - EYE_ART_X}px`, top: `${CENTER - EYE_ART_Y}px`,
    width: `${CURSOR_SIZE}px`, height: `${CURSOR_SIZE}px`, pointerEvents: 'none', display: 'block',
  });
  // Tiny surface, cap raster cost even on a high-DPI display. The browser
  // can composite the one fixed group without repainting the page layout.
  const dpr = Math.min(1.25, window.devicePixelRatio || 1);
  canvas.width = canvas.height = Math.round(SURFACE * dpr);
  Object.assign(canvas.style, {
    position: 'absolute', inset: '0', width: `${SURFACE}px`, height: `${SURFACE}px`,
    pointerEvents: 'none', opacity: '0', transition: 'none', display: 'block',
  });
  const scale = canvas.width / SURFACE;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Canvas ABOVE the bitmap, still inside the exact SAME transformed layer:
  // even if a trail shape is one frame old, its head cannot detach.
  layer.append(art, canvas);
  document.body.appendChild(layer);

  const hideNative = document.createElement('style');
  hideNative.textContent = `@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
    html.${ACTIVE_CLASS}, html.${ACTIVE_CLASS} * { cursor: none !important; }
  }`;
  document.head.appendChild(hideNative);
  art.src = ART_URL;

  const samples: Point[] = [];
  let disposed = false, visible = false, lastTarget: EventTarget | null = null, allowed = false;
  let lastX = NaN, lastY = NaN, lastMotion = 0, mode: Mode = 'idle';
  let scrollDirection = -1, paintedScrollDirection = -1;
  let raf = 0, idleTimer = 0, fadeTimer = 0, fading = false, hasBeam = false;
  let lastPaint = -Infinity, light = false, slow = 0, healthy = 0;
  let ready = false;

  const canShow = () => ready || (art.complete && art.naturalWidth === CURSOR_SIZE);
  const onArtLoad = () => { ready = art.naturalWidth === CURSOR_SIZE; };
  const refreshTarget = (target: EventTarget | null) => {
    if (target !== lastTarget) { lastTarget = target; allowed = eligible(target); }
    return allowed;
  };
  const moveLayer = (x: number, y: number) => {
    // No lerp, transition, DOM measurement or rAF wait for cursor position.
    if (x === lastX && y === lastY && visible) return;
    lastX = x; lastY = y;
    layer.style.transform = `translate3d(${x + EYE_X - CENTER}px,${y + EYE_Y - CENTER}px,0)`;
    if (!visible) {
      layer.style.visibility = 'visible';
      root.classList.add(ACTIVE_CLASS);
      visible = true;
    }
  };
  const cancelIdle = () => {
    if (idleTimer) window.clearTimeout(idleTimer);
    idleTimer = 0;
  };
  const cancelFade = () => {
    if (fadeTimer) window.clearTimeout(fadeTimer);
    fadeTimer = 0; fading = false;
    canvas.style.transition = 'none';
  };
  const clearLaser = () => {
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
    cancelIdle(); cancelFade();
    samples.length = 0;
    mode = 'idle';
    scrollDirection = paintedScrollDirection = -1;
    if (hasBeam) ctx.clearRect(0, 0, SURFACE, SURFACE);
    hasBeam = false;
    canvas.style.opacity = '0';
    lastPaint = -Infinity;
  };
  const hide = () => {
    clearLaser();
    if (visible) {
      layer.style.visibility = 'hidden';
      root.classList.remove(ACTIVE_CLASS);
      visible = false;
    }
    lastX = lastY = NaN;
    lastTarget = null; allowed = false;
  };
  const showLaser = () => {
    if (fading) cancelFade();
    if (!hasBeam || canvas.style.opacity !== '1') canvas.style.opacity = '1';
    hasBeam = true;
  };
  const beginFade = () => {
    cancelIdle();
    if (!hasBeam) { clearLaser(); return; }
    if (fading) return;
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0; fading = true;
    // Fade only the tiny canvas via compositor-friendly opacity. No path
    // recalculation during the fade, and no permanent animation frame loop.
    canvas.style.transition = `opacity ${FADE_MS}ms ease-out`;
    canvas.style.opacity = '0';
    fadeTimer = window.setTimeout(clearLaser, FADE_MS + 10);
  };
  const checkIdle = () => {
    idleTimer = 0;
    const limit = mode === 'scroll' ? SCROLL_IDLE_DELAY : IDLE_DELAY;
    const remaining = limit - (performance.now() - lastMotion);
    if (remaining > 0) idleTimer = window.setTimeout(checkIdle, remaining);
    else beginFade();
  };
  const scheduleIdle = () => {
    if (!idleTimer) idleTimer = window.setTimeout(checkIdle, mode === 'scroll' ? SCROLL_IDLE_DELAY : IDLE_DELAY);
  };

  // At most four contiguous tapered sections and two strokes per section.
  // Heavy frame pressure reduces this to two sections without changing the
  // eye anchor, artwork, total trail length or portrait quality.
  const paint = (path: readonly TrailPoint[]) => {
    if (path.length < 2) return false;
    const head = path[0], length = path[path.length - 1].distance;
    if (length < .8) return false;
    const ox = head.x - CENTER, oy = head.y - CENTER;
    const groups = light ? 2 : 4;
    ctx.clearRect(0, 0, SURFACE, SURFACE);
    let end = path.length - 1;
    while (end > 0) {
      const band = Math.min(groups - 1, Math.floor((1 - path[end].distance / length) * groups));
      let start = end - 1;
      while (start > 0 && Math.min(groups - 1, Math.floor((1 - path[start].distance / length) * groups)) === band) start--;
      const first = path[end], last = path[start];
      const a = 1 - first.distance / length, b = 1 - last.distance / length;
      const mean = (a + b) / 2;
      ctx.beginPath();
      ctx.moveTo(first.x - ox, first.y - oy);
      for (let i = end - 1; i >= start; i--) {
        const c = controls(path, i), p = path[i];
        ctx.bezierCurveTo(c[2] - ox, c[3] - oy, c[0] - ox, c[1] - oy, p.x - ox, p.y - oy);
      }
      // For a closed/tight loop avoid a degenerate gradient. Use a single
      // gradient for both glow and core rather than filters or shadow blur.
      if (distance(first, last) < 2) ctx.strokeStyle = `rgba(255,67,101,${mean})`;
      else {
        const g = ctx.createLinearGradient(first.x - ox, first.y - oy, last.x - ox, last.y - oy);
        g.addColorStop(0, `rgba(255,40,79,${a})`);
        g.addColorStop(1, `rgba(255,${Math.round(54 + b * 55)},${Math.round(91 + b * 47)},${b})`);
        ctx.strokeStyle = g;
      }
      ctx.globalAlpha = .26;
      ctx.lineWidth = 2.5 + mean * 4.0;
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.lineWidth = .65 + mean * 1.8;
      ctx.stroke();
      end = start;
    }
    ctx.globalAlpha = 1;
    showLaser();
    return true;
  };
  const scrollPath = (): TrailPoint[] => {
    const x = lastX + EYE_X, y = lastY + EYE_Y;
    const angle = scrollDirection * Math.PI / 2;
    return [
      { x, y, time: lastMotion, distance: 0 },
      { x: x + Math.cos(angle) * 72, y: y + Math.sin(angle) * 72, time: lastMotion, distance: 72 },
    ];
  };
  const draw = (now: number) => {
    raf = 0;
    if (disposed || !visible || fading || mode === 'idle') return;
    const start = performance.now(), gap = now - lastPaint;
    const activeGap = Number.isFinite(lastPaint) && gap < 120;
    const crowded = activeGap && gap > 28;
    if (crowded) { healthy = 0; if (++slow >= 2) light = true; }
    else if (activeGap && gap < 21) { slow = 0; if (++healthy >= 8) light = false; }
    const path = mode === 'scroll' ? scrollPath() : buildHybridWolfPath(samples, start, light);
    if (paint(path)) {
      lastPaint = now;
      if (mode === 'scroll') paintedScrollDirection = scrollDirection;
    }
    if (performance.now() - start > 3) { healthy = 0; if (++slow >= 2) light = true; }
    // No rAF is scheduled here. Input events alone request the next paint.
  };
  const requestPaint = () => { if (!raf) raf = window.requestAnimationFrame(draw); };
  const push = (x: number, y: number, time: number) => {
    const last = samples[samples.length - 1];
    const point = { x: x + EYE_X, y: y + EYE_Y, time: Math.max(last?.time ?? 0, time) };
    if (last && point.time - last.time >= TRAIL_AGE) samples.length = 0;
    else if (last && distance(last, point) < .9) {
      samples[samples.length - 1] = point;
      return;
    }
    samples.push(point);
    while (samples.length > MAX_SAMPLES || (samples.length > 2 && point.time - samples[0].time > TRAIL_AGE + 20)) samples.shift();
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || document.hidden || !canShow()) { if (visible) hide(); return; }
    // Target changes are checked once; no getComputedStyle or layout reads.
    if (e.buttons) { lastTarget = null; }
    if (!refreshTarget(e.target)) { if (visible) hide(); return; }
    const moved = e.clientX !== lastX || e.clientY !== lastY;
    moveLayer(e.clientX, e.clientY);
    if (e.buttons) { if (mode !== 'idle' || hasBeam) clearLaser(); return; }
    if (!moved) return; // scrolling can dispatch synthetic stationary moves
    const now = performance.now();
    if (mode === 'scroll' || (samples.length && now - lastMotion >= TRAIL_AGE)) clearLaser();
    else if (fading) {
      // Return to live rendering immediately; stale geometry remains
      // anchored to this layer, and will be replaced at the next paint.
      cancelFade();
    }
    mode = 'mouse';
    // Keep quick zigzags between browser frames; limit coalesced work.
    const events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
    for (let i = Math.max(0, events.length - (light ? 4 : 8)); i < events.length; i++) {
      const p = events[i];
      push(p.clientX, p.clientY, Math.min(now, Math.max(now - TRAIL_AGE, p.timeStamp)));
    }
    push(e.clientX, e.clientY, now);
    lastMotion = now;
    scheduleIdle();
    if (samples.length > 1) requestPaint();
  };
  const onWheel = (e: WheelEvent) => {
    if (document.hidden || !canShow() || e.ctrlKey || e.metaKey || e.buttons || (!e.deltaX && !e.deltaY)) return;
    if (!refreshTarget(e.target)) { if (visible) hide(); return; }
    moveLayer(e.clientX, e.clientY);
    if (mode !== 'scroll') { clearLaser(); mode = 'scroll'; }
    const direction = Math.abs(e.deltaY) >= Math.abs(e.deltaX)
      ? (e.deltaY > 0 ? 3 : 1) : (e.deltaX > 0 ? 2 : 0);
    if (fading) { cancelFade(); if (hasBeam) showLaser(); }
    scrollDirection = direction;
    lastMotion = performance.now();
    scheduleIdle();
    // Wheel events may be frequent, but only changed direction needs a
    // paint. Cursor and beam remain in the same viewport-fixed layer.
    if (paintedScrollDirection !== direction || !hasBeam) requestPaint();
  };
  const onScroll = () => {
    if (mode !== 'scroll' || document.hidden) return;
    if (fading) { cancelFade(); if (hasBeam) showLaser(); }
    lastMotion = performance.now();
    scheduleIdle();
  };
  const onOver = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !canShow() || document.hidden) return;
    // Handoff immediately to a native text/drag/disabled cursor.
    if (!refreshTarget(e.target)) { if (visible) hide(); }
  };
  const onOut = (e: PointerEvent) => {
    if (!visible) return;
    if (e.relatedTarget && !eligible(e.relatedTarget)) { hide(); return; }
    if (!e.relatedTarget && (e.clientX <= 0 || e.clientY <= 0 ||
        e.clientX >= window.innerWidth || e.clientY >= window.innerHeight)) hide();
  };
  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !refreshTarget(e.target)) hide();
    else clearLaser();
    lastTarget = null;
  };
  const onUp = () => { lastTarget = null; };
  const onVisibility = () => { if (document.hidden) hide(); };
  const onFocus = (e: FocusEvent) => {
    if (e.target instanceof Element && e.target.closest('dialog[open]')) hide();
  };
  const onArtError = () => { ready = false; hide(); };
  art.addEventListener('load', onArtLoad);
  art.addEventListener('error', onArtError);
  // Capture early in the event phase so the transform is written before the
  // Home portrait's other pointer listeners do work. Never intercept clicks.
  const capturePassive = { passive: true, capture: true };
  window.addEventListener('pointermove', onMove, capturePassive);
  window.addEventListener('pointerover', onOver, capturePassive);
  window.addEventListener('pointerout', onOut, capturePassive);
  window.addEventListener('pointerdown', onDown, capturePassive);
  window.addEventListener('pointerup', onUp, capturePassive);
  window.addEventListener('pointercancel', hide, capturePassive);
  window.addEventListener('wheel', onWheel, capturePassive);
  window.addEventListener('scroll', onScroll, capturePassive);
  root.addEventListener('pointerleave', hide, { passive: true });
  window.addEventListener('blur', hide);
  document.addEventListener('visibilitychange', onVisibility);
  document.addEventListener('focusin', onFocus);

  return () => {
    disposed = true;
    hide();
    window.removeEventListener('pointermove', onMove, true);
    window.removeEventListener('pointerover', onOver, true);
    window.removeEventListener('pointerout', onOut, true);
    window.removeEventListener('pointerdown', onDown, true);
    window.removeEventListener('pointerup', onUp, true);
    window.removeEventListener('pointercancel', hide, true);
    window.removeEventListener('wheel', onWheel, true);
    window.removeEventListener('scroll', onScroll, true);
    root.removeEventListener('pointerleave', hide);
    window.removeEventListener('blur', hide);
    document.removeEventListener('visibilitychange', onVisibility);
    document.removeEventListener('focusin', onFocus);
    art.removeEventListener('load', onArtLoad);
    art.removeEventListener('error', onArtError);
    layer.remove(); hideNative.remove();
  };
}

export default function WolfEyeLaserTrail() {
  useEffect(() => {
    const enabled = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let dispose: (() => void) | null = null;
    const sync = () => {
      if (enabled.matches && !dispose) dispose = installHybridWolf();
      else if (!enabled.matches && dispose) { dispose(); dispose = null; }
    };
    sync(); enabled.addEventListener('change', sync);
    return () => { enabled.removeEventListener('change', sync); dispose?.(); };
  }, []);
  return null;
}
