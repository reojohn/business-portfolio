import React from 'react';
import '../creative-identity.css';

// Independent, nonessential presentation effects. Never touch the portrait engine.
export default class CreativeIdentity extends React.Component {
  private root: HTMLElement | null = null;
  private cleanup: (() => void) | null = null;
  componentDidMount() {
    const root = this.root;
    if (!root) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    let observer: IntersectionObserver | null = null;
    let visible = false, entered = false, frame = 0;
    let px = 0, py = 0, pointerX = 0, pointerY = 0, pointerPending = false;
    const artwork = root.querySelector<HTMLElement>('.ci-artwork-motion');
    const setVar = (name: string, value: string) => { if(artwork && artwork.style.getPropertyValue(name)!==value) artwork.style.setProperty(name,value); };
    const reset = () => {
      px = py = 0; pointerPending = false;
      for (const name of ['--ci-x','--ci-y','--ci-scroll']) artwork?.style.removeProperty(name);
    };
    const draw = () => {
      frame = 0;
      if (!visible || reduce.matches) return;
      const r = root.getBoundingClientRect();
      if(pointerPending){pointerPending=false;px=Math.max(-1,Math.min(1,2*(pointerX-r.left)/Math.max(1,r.width)-1));py=Math.max(-1,Math.min(1,2*(pointerY-r.top)/Math.max(1,r.height)-1));}
      const progress = Math.max(-1,Math.min(1,(innerHeight/2-(r.top+r.height/2))/Math.max(1,innerHeight/2+r.height/2)));
      setVar('--ci-scroll', `${progress*30}px`);
      setVar('--ci-x', `${px*3}deg`);
      setVar('--ci-y', `${py*-2}deg`);
    };
    const schedule = () => { if (visible && !reduce.matches && !frame) frame = requestAnimationFrame(draw); };
    const leave = () => { px = py = 0; pointerPending=false; schedule(); };
    const move = (e: PointerEvent) => {
      if (!fine.matches || reduce.matches || e.pointerType !== 'mouse') return;
      pointerX=e.clientX;pointerY=e.clientY;pointerPending=true;
      schedule();
    };
    const stop = () => { if(frame) cancelAnimationFrame(frame); frame=0; reset(); };
    const configure = () => {
      observer?.disconnect(); observer = null; visible = false; stop();
      root.classList.remove('ci-entered');
      if (reduce.matches || !('IntersectionObserver' in window)) return;
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          visible=entry.isIntersecting;
          if (visible) {
            if (!entered && entry.intersectionRatio >= .12) { entered=true; root.classList.add('ci-entered'); }
            schedule();
          } else stop();
        }
      },{threshold:[0,.12]});
      observer.observe(root);
    };
    configure();
    root.addEventListener('pointermove',move,{passive:true});
    root.addEventListener('pointerleave',leave);
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule,{passive:true});
    reduce.addEventListener('change',configure); fine.addEventListener('change',leave);
    this.cleanup=()=>{
      observer?.disconnect(); stop();
      root.removeEventListener('pointermove',move); root.removeEventListener('pointerleave',leave);
      window.removeEventListener('scroll',schedule); window.removeEventListener('resize',schedule);
      reduce.removeEventListener('change',configure); fine.removeEventListener('change',leave);
    };
  }
  componentWillUnmount() { this.cleanup?.(); }
  render() {
    return <section id="creative-identity" className="creative-identity" ref={node=>{this.root=node;}} aria-labelledby="creative-identity-title">
      <div className="ci-ambient" aria-hidden="true" />
      <div className="ci-grain" aria-hidden="true" />
      <div className="ci-top"><h2 id="creative-identity-title"><span aria-hidden="true" />Creative identity</h2><span>THE OTHER SIDE OF THE SCREEN</span></div>
      <div className="ci-stage">
        <div className="ci-artwork-enter"><div className="ci-artwork-motion">
          <img className="ci-artwork" src={`${import.meta.env.BASE_URL}assets/creative-identity.png`} width={1536} height={1024} alt="Creative portrait collage of Reo in an AC Milan jersey, with crimson ribbons, digital interface graphics and the words I'm just cool." decoding="async" loading="lazy" draggable={false} />
        </div></div>
      </div>
      <div className="ci-bottom"><span>PERSONAL EXPRESSION <i aria-hidden="true" /> DIGITAL CREATIVITY</span><a href="#about">Get to know me <span aria-hidden="true">↓</span></a></div>
    </section>;
  }
}
