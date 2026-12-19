import React, {useEffect, useRef, useState} from 'react';
import './WorkShowcase.css';
import WorkConcaveWall from './WorkConcaveWall';
import {TOUCH_PERFORMANCE_QUERY} from './useTouchPerformance';

const modes = [
  {id:'grid', label:'Grid', path:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'},
  {id:'carousel', label:'Carousel', path:'M7 4h10v16H7z M3 7v10 M21 7v10'},
  {id:'spotlight', label:'Spotlight', path:'M3 4h18v16H3z M13 4v16 M16 9h2 M16 13h2'},
  {id:'flow', label:'Cover Flow', path:'M8 3h8v18H8z M5 6L2 8v8l3 2 M19 6l3 2v8l-3 2'},
  {id:'originals', label:'Originals', path:'M3 4h5v16H3z M10 4h5v16h-5z M17 4h4v16h-4z'},
  {id:'list', label:'List', path:'M3 5h3v3H3z M9 6.5h12 M3 11h3v3H3z M9 12.5h12 M3 17h3v3H3z M9 18.5h12'},
] as const;
type Mode = typeof modes[number]['id'];
type Item = {id:string; name:string; number:string; category:string; description:string; tags:string[]; live:string; repo:string; status?:string};
// Separate preferences so a desktop choice never overrides the touch layout.
// Version 3 starts with the new defaults instead of the old shared preference.
type WorkDevice = 'desktop' | 'mobile';
const storageKey = (device:WorkDevice) => `ra-work-view-v3-${device}`;
const deviceFor = (matches:boolean):WorkDevice => matches ? 'mobile' : 'desktop';
function currentDevice():WorkDevice {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? deviceFor(window.matchMedia(TOUCH_PERFORMANCE_QUERY).matches)
    : 'desktop';
}
function initialMode(device:WorkDevice = currentDevice()):Mode {
  const fallback = device === 'mobile' ? 'spotlight' : 'carousel';
  try {
    const saved = localStorage.getItem(storageKey(device));
    return modes.find(m=>m.id===saved)?.id ?? fallback;
  } catch { return fallback; }
}
function Glyph({path}:{path:string}) {return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={path}/></svg>;}

// Only the active layout is mounted; all project data and actions are shared by the parent.
export default function WorkShowcase<T extends Item>({projects,renderCard,renderArt,renderOriginals,onOpen}:{renderOriginals:()=>React.ReactNode;projects:readonly T[];renderCard:(p:T)=>React.ReactNode;renderArt:(p:T)=>React.ReactNode;onOpen:(p:T,e:React.MouseEvent<HTMLButtonElement>)=>void}) {
  const [mode,setMode] = useState<Mode>(()=>initialMode());
  const device = useRef<WorkDevice>(currentDevice());
  const [index,setIndex] = useState(0);
  const direction = useRef(1);
  const thumbnailStrip = useRef<HTMLDivElement>(null);
  const swipe = useRef<{x:number;y:number;id:number}|null>(null);
  const suppressClick = useRef(0);
  const count = projects.length;
  const swipable = mode==='flow';
  const active = projects[index % Math.max(1,count)];
  const step = (delta:number) => { if(count>1){direction.current=delta;setIndex(i=>(i+delta+count)%count);} };
  const chooseProject = (i:number) => { direction.current=i<index?-1:1;setIndex(i); };
  const chooseMode = (next:Mode) => {
    swipe.current=null;
    device.current=currentDevice();
    setMode(next);
    try{localStorage.setItem(storageKey(device.current),next);}catch{/* storage unavailable */}
  };
  // Re-evaluate the layout only when the device category changes, not on
  // every resize. Preserve the selected project and each category's choice.
  useEffect(()=>{
    const media=window.matchMedia(TOUCH_PERFORMANCE_QUERY);
    const sync=()=>{
      const nextDevice=deviceFor(media.matches);
      if(nextDevice===device.current) return;
      device.current=nextDevice;
      swipe.current=null;
      setMode(initialMode(nextDevice));
    };
    sync();
    if(typeof media.addEventListener === 'function') {
      media.addEventListener('change',sync);
      return ()=>media.removeEventListener('change',sync);
    }
    media.addListener(sync);
    return ()=>media.removeListener(sync);
  },[]);
  useEffect(()=>{ window.dispatchEvent(new Event('portfolio:work-layout')); },[mode,index]);
  // Keep arrow-key/button selections in view without scrolling the page itself.
  useEffect(()=>{
    if(mode!=='spotlight') return;
    const strip=thumbnailStrip.current;
    const selected=strip?.querySelector<HTMLButtonElement>('button[aria-current="true"]');
    if(!strip||!selected) return;
    const viewport=strip.getBoundingClientRect(), card=selected.getBoundingClientRect();
    const left=viewport.left+strip.clientLeft+4;
    const right=viewport.left+strip.clientLeft+strip.clientWidth-4;
    if(card.left<left) strip.scrollLeft+=card.left-left;
    else if(card.right>right) strip.scrollLeft+=card.right-right;
  },[mode,index,count]);
  const previous = projects[(index+count-1)%count], next = projects[(index+1)%count];
  const preview = (p:T, offset:number) => <button type="button" key={`${offset}-${p.id}`} className={`work-side work-side-${offset<0?'prev':'next'}`} aria-label={`Show ${p.name}`} onClick={e=>{if(e.detail===0) e.currentTarget.closest('.work-browser')?.querySelector<HTMLButtonElement>(offset<0?'[aria-label="Previous project"]':'[aria-label="Next project"]')?.focus();step(offset);}}>{renderArt(p)}<span className="work-side-caption"><small>/{p.number}</small><strong>{p.name}</strong></span></button>;
  if(!active) return null;
  return <div className="work-showcase" data-view={mode}>
    <div className="work-view-toolbar">
      <div className="work-view-heading"><span>PROJECT ARCHIVE</span><strong>{String(count).padStart(2,'0')} projects</strong></div>
      <div className="work-view-switch" role="group" aria-label="Project display mode">
        {modes.map(m=><button type="button" key={m.id} aria-pressed={mode===m.id} className="work-view-button" onClick={()=>chooseMode(m.id)}><Glyph path={m.path}/><span>{m.label}</span></button>)}
      </div>
    </div>
    {mode==='carousel' ? <WorkConcaveWall projects={projects} index={index} onChange={chooseProject} renderArt={renderArt} onOpen={onOpen}/> : mode==='originals' ? renderOriginals() : mode==='grid'||mode==='list' ? <div className={mode==='grid'?'project-grid':'work-list'} key={mode}>{projects.map(p=>renderCard(p))}</div> :
      <div className={`work-browser work-browser-${mode}`} role="region" aria-label={`${modes.find(m=>m.id===mode)?.label} project browser`} onKeyDown={e=>{
        if(e.target instanceof HTMLInputElement || e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented||e.key!=='ArrowLeft'&&e.key!=='ArrowRight') return;
        e.preventDefault();
        if(e.target instanceof Element && e.target.closest('.work-stage')) e.currentTarget.querySelector<HTMLButtonElement>(e.key==='ArrowLeft'?'[aria-label="Previous project"]':'[aria-label="Next project"]')?.focus();
        step(e.key==='ArrowLeft'?-1:1);
      }}>
        <div className="work-browse-controls">
          <button type="button" className="work-arrow" aria-label="Previous project" onClick={()=>step(-1)} disabled={count<2}><Glyph path="M15 5l-7 7 7 7"/></button>
          <div className="work-counter" aria-live="polite" aria-atomic="true"><strong>{active.number} <span>/ {String(count).padStart(2,'0')}</span></strong><span>{active.name}</span></div>
          <button type="button" className="work-arrow" aria-label="Next project" onClick={()=>step(1)} disabled={count<2}><Glyph path="M9 5l7 7-7 7"/></button>
        </div>
        <div className={`work-stage${swipable?' work-swipe':''}`} onPointerDown={e=>{
          suppressClick.current=0;swipe.current=null;
          if(!swipable||e.pointerType!=='touch'||!e.isPrimary) return;
          if(e.target instanceof Element && e.target.closest('button,a,input')) return;
          swipe.current={x:e.clientX,y:e.clientY,id:e.pointerId};
        }} onPointerUp={e=>{const s=swipe.current; swipe.current=null; if(!s||s.id!==e.pointerId) return; const dx=e.clientX-s.x,dy=e.clientY-s.y; if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5){ suppressClick.current=performance.now()+400; step(dx<0?1:-1); }}} onPointerCancel={()=>{swipe.current=null;}} onClickCapture={e=>{
          // Touch swipes should not activate the card's click-through link (see suppression below).
          if(e.detail!==0&&suppressClick.current>performance.now()){ e.preventDefault();e.stopPropagation(); } suppressClick.current=0;
        }}>
          {swipable&&count>1&&preview(previous,-1)}
          <div className={`work-active${direction.current<0?' work-from-left':' work-from-right'}`} key={active.id}>{renderCard(active)}</div>
          {swipable&&count>1&&preview(next,1)}
        </div>
        {mode==='spotlight'?<div ref={thumbnailStrip} className="work-thumbnails" role="group" aria-label="Scrollable project thumbnails">{projects.map((p,i)=><button type="button" key={p.id} aria-current={i===index?'true':undefined} aria-label={`Show ${p.name}`} onClick={()=>chooseProject(i)}>{renderArt(p)}<span>{p.name}</span></button>)}</div>:
          <div className="work-pagination" role="group" aria-label="Choose project">{projects.map((p,i)=><button type="button" key={p.id} className="work-dot" aria-current={i===index?'true':undefined} aria-label={`Show ${p.name}`} onClick={()=>chooseProject(i)}><span/></button>)}</div>}
        <div className="reo-scrubber"><label htmlFor="reo-project-index"><small>ARCHIVE / SEEK</small><strong>{active.name}</strong></label><input id="reo-project-index" type="range" min={0} max={count-1} step={1} value={index} disabled={count<2} aria-valuetext={`${active.name}, ${index+1} of ${count}`} onChange={e=>chooseProject(Number(e.currentTarget.value))} style={{'--seek':`${index/Math.max(1,count-1)*100}%`} as React.CSSProperties}/><output htmlFor="reo-project-index">{active.number} / {String(count).padStart(2,'0')}</output></div>
        <p className="work-browser-hint">{swipable?'Swipe or use the arrow controls to explore.':'Scroll to browse, select a project, or use the arrow controls.'}</p>
      </div>}
  </div>;
}
