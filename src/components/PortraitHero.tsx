import React from 'react';
import PortraitBanner from './PortraitBanner';
import PortraitCursors from './PortraitCursors';
import { PortraitChrome, PortraitControls } from './PortraitChrome';
import { createPortraitEngine } from '../engine/portraitEngine.js';
import { mountHeroAudio, playHeroSound } from './heroAudio';

type HeroState = {
  loaded: boolean;
  percent: number;
  enabled: boolean;
  busy: boolean;
  revealed: boolean;
  transition: number;
  error: string;
  renderer: string;
};

const dust = Array.from({ length: 38 }, (_, i) => ({
  left: `${(i * 73.47) % 100}%`, top: `${(i * 39.73) % 100}%`,
  '--d': `${5 + i % 8}s`, '--delay': `-${i % 13}s`,
} as React.CSSProperties));

// The engine is mounted once and disposed when this hero leaves the page.
// React owns controls, status, loading and branding; the engine owns its canvas.
export default class PortraitHero extends React.Component<Record<string, never>, HeroState> {
  state: HeroState = { loaded: false, percent: 0, enabled: false, busy: false, revealed: false, transition: 0, error: '', renderer: '' };
  private root: HTMLElement | null = null;
  private host: HTMLDivElement | null = null;
  private engine: ReturnType<typeof createPortraitEngine> | null = null;
  private setRoot = (node: HTMLElement | null) => { this.root = node; };
  private setHost = (node: HTMLDivElement | null) => { this.host = node; };
  private audioCleanup: (() => void) | null = null;
  private presentationCleanup: (() => void) | null = null;
  private setupPresentation(root: HTMLElement) {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const button = root.querySelector<HTMLButtonElement>('#toggle');
    const bar = root.querySelector<HTMLElement>('#bar');
    let frame = 0, x = 0, y = 0, lastDraw = -Infinity;
    let rect: DOMRect | null = null, barRect: DOMRect | null = null;
    let buttonWidth = 0, buttonHeight = 0;
    const values = new Map<string,string>();
    const invalidate = () => { rect = barRect = null; };
    const write = (key:string, value:number) => {
      const next = `${Math.round(value * 4) / 4}px`;
      if (values.get(key) === next) return;
      values.set(key,next);
      root.style.setProperty(key,next);
    };
    const reset = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0; lastDraw = -Infinity;
      if (values.size) {
        for (const prop of values.keys()) root.style.removeProperty(prop);
        values.clear();
      }
      invalidate();
    };
    const draw = (now:number) => {
      frame = 0;
      if (motion.matches || !fine.matches || !this.state.loaded || document.hidden) return reset();
      // The subtle parallax already eases over 600ms; 30Hz input is enough.
      if (now-lastDraw<30) { frame=requestAnimationFrame(draw); return; }
      lastDraw=now;
      const r = rect || (rect = root.getBoundingClientRect());
      const u = Math.max(-1, Math.min(1, (x-r.left)/Math.max(1,r.width)*2-1));
      const v = Math.max(-1, Math.min(1, (y-r.top)/Math.max(1,r.height)*2-1));
      let magnet={x:0,y:0};
      if (button && bar && !button.disabled) {
        if(!barRect) {
          barRect=bar.getBoundingClientRect();
          buttonWidth=button.offsetWidth; buttonHeight=button.offsetHeight;
        }
        const b=barRect;
        const dx=x-(b.left+b.width/2),dy=y-(b.top+b.height/2);
        const near=Math.abs(dx)<buttonWidth/2+20&&Math.abs(dy)<buttonHeight/2+12;
        if(near)magnet={x:Math.max(-6,Math.min(6,dx*.065)),y:Math.max(-4,Math.min(4,dy*.13))};
      }
      write('--hero-x',u*12);write('--hero-y',v*8);
      write('--mag-x',magnet.x);write('--mag-y',magnet.y);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || motion.matches || !fine.matches || !this.state.loaded) return;
      if(x===event.clientX&&y===event.clientY&&values.size)return;
      x=event.clientX; y=event.clientY;
      if (!frame) frame=requestAnimationFrame(draw);
    };
    const sizeObserver=typeof ResizeObserver==='undefined'?null:new ResizeObserver(invalidate);
    sizeObserver?.observe(root);if(bar)sizeObserver?.observe(bar);if(button)sizeObserver?.observe(button);
    root.addEventListener('pointermove',move,{passive:true});
    root.addEventListener('pointerleave',reset);
    window.addEventListener('scroll',reset,{passive:true});
    window.addEventListener('resize',invalidate,{passive:true});
    motion.addEventListener('change',reset); fine.addEventListener('change',reset);
    this.presentationCleanup=()=>{
      reset();sizeObserver?.disconnect();
      root.removeEventListener('pointermove',move);root.removeEventListener('pointerleave',reset);
      window.removeEventListener('scroll',reset);window.removeEventListener('resize',invalidate);
      motion.removeEventListener('change',reset);fine.removeEventListener('change',reset);
    };
  }
  private toggle = () => this.engine?.toggle();

  componentDidMount() {
    if (!this.root || !this.host) return;
    this.setupPresentation(this.root);
    this.audioCleanup = mountHeroAudio();
    this.engine = createPortraitEngine({ root: this.root, host: this.host, assetBase: `${import.meta.env.BASE_URL}assets/`, onSound: playHeroSound, onUI: (patch: Partial<HeroState>) => this.setState(state => ({ ...state, ...patch })) });
  }

  componentWillUnmount() {
    this.presentationCleanup?.();
    this.audioCleanup?.();
    this.engine?.dispose();
    this.engine = null;
  }

  render() {
    const { loaded, percent, enabled, revealed, transition, error, renderer } = this.state;
    return <section id="hero" ref={this.setRoot} className={`signature-hero${revealed ? ' mode-reveal' : ''}${loaded ? ' signature-loaded' : ''}`} aria-label="Interactive developer portrait" data-renderer={renderer}>
      <div className="signature-atmosphere" aria-hidden="true"><div className="signature-halo" /><div className="signature-orbit" /><div className="signature-orbit signature-orbit-outer" /></div>
      <PortraitBanner />
      <div id="stage-host" ref={this.setHost} />
      <div className="dust" id="dust" aria-hidden="true">{dust.map((style, i) => <i key={i} style={style} />)}</div>
      <div id="grain" />
      <div id="vignette" />
      {/* The cursor component retains its visual layer until the exit finishes. */}
      {loaded && !error && <PortraitCursors shown={revealed && transition === 0} />}
      <PortraitChrome revealed={revealed} transition={transition} />
      <div id="scanline" className="scanline" />
      <PortraitControls enabled={enabled} revealed={revealed} transition={transition} onToggle={this.toggle} />
      <div id="loading" role="status" className={loaded ? 'hidden' : undefined}><div id="ring"><span id="percent">{percent}%</span></div></div>
      {new URLSearchParams(window.location.search).get('diagnostics') === '1' && <output className="performance-panel" data-performance-panel aria-label="Renderer diagnostics" aria-live="off">Loading renderer…</output>}
      <div id="error" role="alert" style={error ? { display: 'grid' } : undefined}>{error}</div>
    </section>;
  }
}
