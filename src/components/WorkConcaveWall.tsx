import React, {useEffect, useMemo, useRef, useState} from 'react';
import type {CSSProperties} from 'react';
import './WorkConcaveWall.css';

type WallProject = {id:string; name:string; number:string; category:string; description:string; tags:string[]; live:string; repo:string; status?:string};
export type ConcaveWallProps<T extends WallProject> = {
  projects:readonly T[]; index:number; onChange:(i:number)=>void;
  renderArt:(p:T)=>React.ReactNode; onOpen:(p:T,e:React.MouseEvent<HTMLButtonElement>)=>void;
};
const wrap=(n:number,c:number)=>(n%c+c)%c;
const delta=(n:number,c:number)=>wrap(n+c/2,c)-c/2;
const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n));
function Chevron({right=false}:{right?:boolean}){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={right?'M9 5l7 7-7 7':'M15 5l-7 7 7 7'}/></svg>}

// Independent DOM/CSS 3D gallery; no licensed code or additional dependency.
export default function WorkConcaveWall<T extends WallProject>({projects,index,onChange,renderArt,onOpen}:ConcaveWallProps<T>){
  const count=projects.length;
  const [drag,setDrag]=useState(0);
  const [dragging,setDragging]=useState(false);
  const dragFrame=useRef(0),pendingDrag=useRef(0);
  // Reuse all artwork elements on drag updates; only panel transforms change.
  const artwork=useMemo(()=>projects.map(p=>renderArt(p)),[projects,renderArt]);
  const clearDragFrame=()=>{if(dragFrame.current)cancelAnimationFrame(dragFrame.current);dragFrame.current=0;};
  useEffect(()=>()=>{if(dragFrame.current)cancelAnimationFrame(dragFrame.current);},[]);
  const pointer=useRef<{id:number;x:number;y:number;step:number;time:number;horizontal:boolean}|null>(null);
  const blockClick=useRef(0);
  const stage=useRef<HTMLDivElement>(null);
  const prevButton=useRef<HTMLButtonElement>(null);
  const nextButton=useRef<HTMLButtonElement>(null);
  const active=projects[index];
  const choose=(i:number)=>{if(count)onChange(wrap(i,count));};
  const cancel=()=>{clearDragFrame();pointer.current=null;setDragging(false);setDrag(0);};
  if(!active)return null;
  return <div className="work-concave" role="region" aria-label="Concave project carousel" aria-roledescription="carousel" onKeyDown={e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
    e.preventDefault(); const right=e.key==='ArrowRight';choose(index+(right?1:-1));
    if((e.target as Element).closest('.work-concave-stage'))(right?nextButton:prevButton).current?.focus();
  }}>
    <div className="work-concave-kicker"><span><i/> IMMERSIVE / PROJECT ARCHIVE</span><span>CONCAVE VIEW</span></div>
    <div className="work-concave-stage" ref={stage} data-dragging={dragging} onPointerDown={e=>{
      if(!e.isPrimary||e.button!==0||count<2)return;
      blockClick.current=0;
      const card=e.currentTarget.querySelector<HTMLElement>('.work-concave-panel');
      pointer.current={id:e.pointerId,x:e.clientX,y:e.clientY,step:Math.max(100,(card?.offsetWidth??260)*1.10),time:performance.now(),horizontal:false};
    }} onPointerMove={e=>{
      const s=pointer.current;if(!s||s.id!==e.pointerId)return;
      const dx=e.clientX-s.x,dy=e.clientY-s.y;
      if(!s.horizontal){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)*1.1){cancel();return;}if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.12)return;s.horizontal=true;e.currentTarget.setPointerCapture(e.pointerId);setDragging(true);}
      pendingDrag.current=clamp(-dx/s.step,-2.2,2.2);
      if(!dragFrame.current)dragFrame.current=requestAnimationFrame(()=>{dragFrame.current=0;setDrag(pendingDrag.current);});
    }} onPointerUp={e=>{
      const s=pointer.current;if(!s||s.id!==e.pointerId)return;
      if(s.horizontal){const amount=-(e.clientX-s.x)/s.step;const velocity=amount/Math.max(1,performance.now()-s.time);const target=clamp(Math.round(amount+clamp(velocity*130,-.6,.6)),-2,2);blockClick.current=performance.now()+350;choose(index+(target|| (Math.abs(amount)>.17?Math.sign(amount):0)));}
      if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);cancel();
    }} onPointerCancel={cancel} onLostPointerCapture={e=>{if(e.target===e.currentTarget)cancel();}} onPointerLeave={()=>{if(pointer.current&&!pointer.current.horizontal)cancel();}} onClickCapture={e=>{if(e.detail!==0&&performance.now()<blockClick.current){e.preventDefault();e.stopPropagation();}}}>
      <div className="work-concave-wall">
        {projects.map((p,i)=>{
          const offset=delta(i-index-drag,count),d=Math.abs(offset),center=i===index;
          const angle=clamp(offset,-2.5,2.5)*.36;
          // Panels along a cylindrical arc. Outer edges sit closer to the viewer.
          const x=Math.sin(angle)/Math.sin(.36)*110;
          const z=(1-Math.cos(angle))*380;
          const style={'--wall-x':`${x}%`,'--wall-z':`${z}px`,'--wall-turn':`${-angle*180/Math.PI}deg`,'--wall-opacity':Math.max(.30,1-d*.23),zIndex:Math.round(20-d*3)} as CSSProperties;
          return <button key={p.id} type="button" className="work-concave-panel" style={style} data-center={center} data-far={d>2.75} tabIndex={center?0:-1} aria-hidden={d>2.75?true:undefined} aria-label={center?`Open ${p.name} overview`:`Center ${p.name}`} onClick={e=>center?onOpen(p,e):choose(i)}>
            <span className="work-concave-art">{artwork[i]}<span className="work-concave-edition">{p.number}</span></span>
          </button>;
        })}
      </div>
    </div>
    <div className="work-concave-gallery-controls">
      <div className="work-concave-navigation" role="group" aria-label="Concave gallery controls">
        <button className="work-arrow" type="button" ref={prevButton} aria-label="Previous project" disabled={count<2} onClick={()=>choose(index-1)}><Chevron/></button>
        <div className="work-concave-counter"><strong>{String(index+1).padStart(2,'0')}</strong><span>/ {String(count).padStart(2,'0')}</span></div>
        <button className="work-arrow" type="button" ref={nextButton} aria-label="Next project" disabled={count<2} onClick={()=>choose(index+1)}><Chevron right/></button>
      </div>
      <div className="work-concave-index" role="group" aria-label="Choose a project">{projects.map((p,i)=><button type="button" key={p.id} aria-label={`Show ${p.name}`} aria-current={i===index?'true':undefined} onClick={()=>choose(i)}><span/></button>)}</div>
      <p className="work-concave-hint">Drag or swipe to browse <span>·</span> Select artwork to explore</p>
    </div>
    <div className="work-concave-dossier">
      <div className="work-concave-dossier-head"><span><i/> SELECTED PROJECT / {active.number}</span><span>PORTFOLIO COLLECTION <b>✦</b></span></div>
      <div className="work-concave-detail">
        <div className="work-concave-caption" aria-live="polite" aria-atomic="true">
          <span>{active.category}</span><h3>{active.name}</h3><p>{active.description}</p>
          <div className="work-concave-tags">{active.tags.map(tag=><span key={tag}>{tag}</span>)}</div>
        </div>
        <div className="work-concave-side">
          <span className="work-concave-side-label">EXPLORE PROJECT</span>
          <div className="work-concave-actions" role="group" aria-label={`${active.name} actions`}>
            <button type="button" className="work-concave-overview" onClick={e=>onOpen(active,e)}>Project overview <span aria-hidden="true">↗</span></button>
            {active.live&&<a href={active.live} target="_blank" rel="noopener noreferrer">Live project <span aria-hidden="true">↗</span></a>}
            {active.repo&&<a href={active.repo} target="_blank" rel="noopener noreferrer">Source code <span aria-hidden="true">↗</span></a>}
            {!active.live&&!active.repo&&active.status&&<span>{active.status}</span>}
          </div>
        </div>
      </div>
    </div>
  </div>;
}
