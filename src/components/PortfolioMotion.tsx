import React from 'react';
import { connectNavbarTelemetry } from './NavbarTelemetry';

// Non-essential effects are isolated from the portrait engine and content.
export default class PortfolioMotion extends React.Component {
  private cleanup: (() => void) | null = null;
  componentDidMount() {
    const body = document.querySelector<HTMLElement>('.portfolio-body');
    if (!body) return;
    const nav = body.querySelector<HTMLElement>('.portfolio-nav');
    const progress = body.querySelector<HTMLElement>('.scroll-progress');
    const telemetry = connectNavbarTelemetry();
    const sections = Array.from(body.querySelectorAll<HTMLElement>('.p-section'));
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.signature-nav .signature-links a,.portfolio-nav .nav-links a,.mobile-drawer-links a'));
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const targets = Array.from(body.querySelectorAll<HTMLElement>('.p-kicker,.about-copy,.section-heading,.contact-intro')).filter(el => !el.closest('.skills-section'));
    let observer: IntersectionObserver | null = null, frame = 0, pointerFrame = 0;
    let active: HTMLElement | null = null, activeCard: HTMLElement | null = null, x = 0, y = 0;
    let cardRect: DOMRect | null = null, controlRect: DOMRect | null = null;
    let layoutDirty = true, scrollRange = 0, threshold = 0, sectionTops: number[] = [], lastId: string | null = null;
    const clearControl = () => {
      if (active) {
        for (const key of ['--px','--py','--rx','--ry','--mx','--my']) active.style.removeProperty(key);
        active.classList.remove('pointer-active');
      }
      active = null; controlRect = null;
    };
    const clearCard = () => {
      if (activeCard) {
        for (const key of ['--card-x','--card-y','--card-rx','--card-ry']) activeCard.style.removeProperty(key);
        activeCard.classList.remove('card-pointer-active');
      }
      activeCard = null; cardRect = null;
    };
    const clearPointer = () => {
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      pointerFrame = 0;
      clearControl(); clearCard();
    };
    const sync = () => {
      frame = 0;
      const y=window.scrollY;
      // Sections are normal-flow elements. Re-measure when their layout changes,
      // not during every scroll frame (which may otherwise force layout).
      if(layoutDirty||!layoutObserver){
        scrollRange=document.documentElement.scrollHeight-innerHeight;
        threshold=(nav?.getBoundingClientRect().height||60)+Math.min(innerHeight*.25,160);
        sectionTops=sections.map(section=>section.getBoundingClientRect().top+y);
        layoutDirty=false;
      }
      const h=scrollRange;
      const fraction = h > 0 ? Math.max(0, Math.min(1, y / h)) : 0;
      const progressTransform = `scaleX(${fraction})`;
      let id = 'hero';
      for (let i=0;i<sections.length;i++) if (sectionTops[i]-y <= threshold) id = sections[i].id;
      if (h > 0 && y >= h - 3) id = sections[sections.length - 1]?.id || '';
      if (progress && progress.style.transform !== progressTransform) progress.style.transform = progressTransform;
      telemetry.update(fraction, id);
      if(id===lastId)return;
      lastId=id;
      for (const link of links) {
        const current = link.hash === `#${id}`;
        if (current && link.getAttribute('aria-current') !== 'location') link.setAttribute('aria-current','location');
        else if (!current && link.hasAttribute('aria-current')) link.removeAttribute('aria-current');
      }
    };
    const queueSync = () => { if (!frame) frame = requestAnimationFrame(sync); };
    const onScroll = () => { queueSync(); clearPointer(); };
    const onLayout = () => { layoutDirty=true;queueSync();clearPointer(); };
    const layoutObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onLayout) : null;
    layoutObserver?.observe(body);
    sections.forEach(section=>layoutObserver?.observe(section));
    const hero=document.getElementById('hero');
    if(hero)layoutObserver?.observe(hero);
    if(nav)layoutObserver?.observe(nav);
    layoutObserver?.observe(document.documentElement);
    const onVisibility = () => { if (document.hidden) clearPointer(); };
    const animate = () => {
      observer?.disconnect(); observer = null;
      clearPointer();
      for (const el of targets) el.classList.remove('motion-enter');
      if (motion.matches || !fine.matches || matchMedia('(max-width: 900px)').matches || new URLSearchParams(location.search).get('record')==='1' || !('IntersectionObserver' in window)) return;
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) {
          const el = entry.target as HTMLElement;
          el.classList.add('motion-enter'); observer?.unobserve(el);
        }
      }, { threshold: .12 });
      for (const el of targets) observer.observe(el);
    };
    const drawPointer = () => {
      pointerFrame = 0;
      if (activeCard && cardRect) {
        // Cache the card's bounds on entry to avoid transform feedback and layout reads on every move.
        const u = Math.max(0,Math.min(1,(x-cardRect.left)/Math.max(1,cardRect.width)));
        const v = Math.max(0,Math.min(1,(y-cardRect.top)/Math.max(1,cardRect.height)));
        activeCard.style.setProperty('--card-x',`${u*100}%`);
        activeCard.style.setProperty('--card-y',`${v*100}%`);
        activeCard.style.setProperty('--card-rx',`${(0.5-v)*7}deg`);
        activeCard.style.setProperty('--card-ry',`${(u-0.5)*9}deg`);
      }
      if (!active) return;
      const r = controlRect||(controlRect=active.getBoundingClientRect());
      const u = Math.max(0,Math.min(1,(x-r.left)/Math.max(1,r.width)));
      const v = Math.max(0,Math.min(1,(y-r.top)/Math.max(1,r.height)));
      active.style.setProperty('--px',`${u*100}%`); active.style.setProperty('--py',`${v*100}%`);
      active.style.setProperty('--rx',`${(0.5-v)*7}deg`); active.style.setProperty('--ry',`${(u-0.5)*9}deg`);
      active.style.setProperty('--mx',`${(u-0.5)*8}px`); active.style.setProperty('--my',`${(v-0.5)*5}px`);
    };
    const onPointer = (e: PointerEvent) => {
      if (motion.matches || !fine.matches || e.pointerType !== 'mouse') { clearPointer(); return; }
      const element = e.target instanceof Element ? e.target : null;
      const card = element?.closest<HTMLElement>('.work-section .project-card,.about-section .about-portrait-card') ?? null;
      if (card !== activeCard) {
        clearCard(); activeCard = card;
        if (activeCard) {
          // Stop a one-shot entrance animation from competing with the interactive transform.
          observer?.unobserve(activeCard);
          activeCard.classList.remove('motion-enter');
          cardRect = activeCard.getBoundingClientRect();
          activeCard.classList.add('card-pointer-active');
        }
      }
      // Keep standalone magnetism, skill effects and dialog art independent.
      // Inside a tilting card, move only the card; avoid nested transforms and layout reads.
      let target = element?.closest<HTMLElement>('.project-art,.skill-card,.p-primary,.p-text-link,.project-details') ?? null;
      if (card && target && card.contains(target)) target = null;
      if (target !== active) { clearControl(); active = target; if(active){controlRect=active.getBoundingClientRect();active.classList.add('pointer-active');} }
      if (!active && !activeCard) return;
      x=e.clientX; y=e.clientY;
      if (!pointerFrame) pointerFrame=requestAnimationFrame(drawPointer);
    };
    animate(); sync();
    body.addEventListener('pointermove',onPointer,{passive:true}); body.addEventListener('pointerleave',clearPointer);
    window.addEventListener('blur',clearPointer);
    document.addEventListener('visibilitychange',onVisibility);
    window.addEventListener('portfolio:work-layout',onLayout);
    window.addEventListener('scroll',onScroll,{passive:true}); window.addEventListener('resize',onLayout,{passive:true});
    motion.addEventListener('change',animate); fine.addEventListener('change',clearPointer);
    this.cleanup = () => {
      telemetry.dispose();
      layoutObserver?.disconnect();
      observer?.disconnect(); clearPointer(); if(frame) cancelAnimationFrame(frame);
      for(const el of targets) el.classList.remove('motion-enter');
      body.removeEventListener('pointermove',onPointer); body.removeEventListener('pointerleave',clearPointer);
      window.removeEventListener('blur',clearPointer);
      document.removeEventListener('visibilitychange',onVisibility);
      window.removeEventListener('portfolio:work-layout',onLayout);
      window.removeEventListener('scroll',onScroll); window.removeEventListener('resize',onLayout);
      motion.removeEventListener('change',animate); fine.removeEventListener('change',clearPointer);
    };
  }
  componentWillUnmount() { this.cleanup?.(); }
  render() { return null; }
}
