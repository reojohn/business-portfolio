import React from 'react';
import ArrowIcon from './ArrowIcon';

export type Destination = 'hero'|'work'|'skills'|'contact';
const visitors: {title:string; detail:string; destination:Destination; glyph:string}[] = [
  {title:'Guest',detail:'Explore the full portfolio',destination:'hero',glyph:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21v-2a8 8 0 0 1 16 0v2'},
  {title:'Recruiter',detail:'Discover selected projects',destination:'work',glyph:'M3 7h18v14H3z M8 7V3h8v4 M3 13h18 M10 13v3h4v-3'},
  {title:'Developer',detail:'Explore the technical stack',destination:'skills',glyph:'M8 6 2 12l6 6 M16 6l6 6-6 6 M14 4l-4 16'},
  {title:'Collaborator',detail:'Start a conversation',destination:'contact',glyph:'M4 5h16v12H9l-5 4z M8 9h8 M8 13h5'},
];
export default function VisitorIntro({onEnter}:{onEnter:(destination:Destination)=>void}) {
  return <main className="visitor-intro" aria-labelledby="visitor-title">
    <header className="visitor-brand"><img src={`${import.meta.env.BASE_URL}assets/reo-glossy-logo.png`} alt="" width="52" height="52"/><span>REO ANDOHUYAN<small>INDEPENDENT DEVELOPER / PORTFOLIO</small></span></header>
    <div className="visitor-content">
      <p className="experience-eyebrow">01 / CHOOSE YOUR EXPERIENCE</p>
      <h1 id="visitor-title">Who is <em>visiting?</em></h1>
      <p>Choose a path into my digital workspace. Every section remains available to everyone.</p>
      <div className="visitor-grid">{visitors.map((v,i)=><button className="visitor-card experience-control" key={v.title} onClick={()=>onEnter(v.destination)} type="button"><span className={`visitor-art visitor-art-${i}`}><small>0{i+1} / ACCESS</small><span className="visitor-medallion" aria-hidden="true"><span/><span/></span><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"><path d={v.glyph}/></svg><span className="visitor-arrow"><ArrowIcon/></span></span><strong>{v.title}</strong><span>{v.detail}</span></button>)}</div>
      <button type="button" className="visitor-skip experience-control" onClick={()=>onEnter('hero')}>Skip selection &amp; enter portfolio <ArrowIcon/></button>
    </div>
    <footer className="visitor-footer"><span>DESIGN / DEVELOP / CONNECT</span><span>NO ACCOUNT REQUIRED</span></footer>
  </main>;
}
