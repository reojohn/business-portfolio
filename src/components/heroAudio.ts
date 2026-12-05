// Original, pre-rendered sound effects. No render loop or audio synthesis at runtime.
export type HeroSound = 'assembly' | 'formed' | 'reveal' | 'reverse' | 'stop';
const names = ['assembly', 'formed', 'reveal', 'reverse'] as const;
type Clip = typeof names[number];
const key = 'ra-portfolio-sound';
export const recording = new URLSearchParams(window.location.search).get('record') === '1';
let enabled = !recording;
try { if (!recording) enabled = localStorage.getItem(key) !== 'off'; } catch { /* private mode */ }
const listeners = new Set<() => void>();
export const subscribeSound = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
export const getSoundEnabled = () => enabled;
let context: AudioContext | undefined;
// Keep assembly and formation at 45%; lower reveal and reverse to 20%.
const EFFECT_VOLUME = 0.45;
const BUTTON_EFFECT_VOLUME = 0.20;
let output: GainNode | undefined;
let source: AudioBufferSourceNode | undefined;
let generation = 0;
let loading: Promise<void> | undefined;
const buffers = new Map<Clip, AudioBuffer>();
let abort: AbortController | undefined;
function prepare() {
  if (!enabled || recording || loading) return;
  try {
    const Constructor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Constructor) return;
    context ??= new Constructor();
    const ctx = context;
    if (!output) {
      const gain = ctx.createGain();
      gain.gain.value = EFFECT_VOLUME;
      gain.connect(ctx.destination);
      output = gain;
    }
    abort = new AbortController();
    const signal = abort.signal;
    loading = Promise.all(names.map(async name => {
      const res = await fetch(`${import.meta.env.BASE_URL}assets/sounds/${name}.mp3`, {signal});
      if (!res.ok) throw Error('Sound unavailable');
      const buffer = await ctx.decodeAudioData(await res.arrayBuffer());
      if (!signal.aborted && context === ctx) buffers.set(name, buffer);
    })).then(() => {}).catch(() => { /* audio must never block the portrait */ });
  } catch { /* unsupported audio */ }
}
export function stopHeroSound() {
  generation++;
  const old = source; source = undefined;
  if (old) { try { old.stop(); } catch {} old.disconnect(); }
}
function unlock() {
  if (!enabled || recording) return;
  prepare();
  if (context && context.state !== 'running') void context.resume().catch(() => {});
}
export function setSoundEnabled(next: boolean) {
  if (recording) return;
  enabled = next;
  try { localStorage.setItem(key, next ? 'on' : 'off'); } catch {}
  if (next) unlock(); else stopHeroSound();
  listeners.forEach(fn => fn());
}
export function mountHeroAudio() {
  if (recording) return () => {};
  // Decode short clips ahead of interaction; autoplay permission is still respected.
  prepare();
  const onHidden = () => { if (document.hidden) stopHeroSound(); };
  window.addEventListener('pointerup', unlock, {passive:true, capture:true});
  window.addEventListener('keydown', unlock, {capture:true});
  window.addEventListener('click', unlock, {capture:true});
  document.addEventListener('visibilitychange', onHidden);
  return () => {
    window.removeEventListener('pointerup', unlock, true);
    window.removeEventListener('keydown', unlock, true);
    window.removeEventListener('click', unlock, true);
    document.removeEventListener('visibilitychange', onHidden);
    stopHeroSound(); abort?.abort(); abort = undefined;
    output?.disconnect(); output = undefined;
    const old = context; context = undefined; loading = undefined; buffers.clear();
    if (old) void old.close().catch(() => {});
  };
}
export function playHeroSound(name: HeroSound) {
  if (name === 'stop') { stopHeroSound(); return; }
  if (!enabled || recording || document.hidden) return;
  const gesture = name === 'reveal' || name === 'reverse';
  if (gesture) unlock();
  const ctx = context;
  if (!ctx) return;
  // Never queue the initial splash until an unrelated later user gesture.
  if (!gesture && (ctx.state !== 'running' || !buffers.has(name))) return;
  stopHeroSound(); const token = generation, started = performance.now();
  const play = () => {
    if (!enabled || document.hidden || token !== generation || context !== ctx || ctx.state !== 'running' || performance.now()-started > 300) return;
    const buffer = buffers.get(name); if (!buffer || !output) return;
    try {
      const node = ctx.createBufferSource(); node.buffer = buffer;
      // Set the gain before each clip so button volume never carries into assembly.
      output.gain.value = gesture ? BUTTON_EFFECT_VOLUME : EFFECT_VOLUME;
      node.connect(output); source = node;
      node.onended = () => { node.disconnect(); if (source === node) source = undefined; };
      node.start();
    } catch { /* silent fallback */ }
  };
  if (ctx.state === 'running' && buffers.has(name)) play();
  else if (gesture) void Promise.all([ctx.resume(), loading]).then(play).catch(() => {});
}
