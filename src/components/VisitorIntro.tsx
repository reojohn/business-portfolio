import React from 'react';
import ArrowIcon from './ArrowIcon';
import {SignatureFlow} from './SignatureFlow';

export type Destination = 'hero'|'work'|'skills'|'contact';
const visitors: {title:string; detail:string; destination:Destination; avatar:string}[] = [
  {title:'Guest',detail:'Explore the full portfolio',destination:'hero',avatar:'guest.webp'},
  {title:'Recruiter',detail:'Discover selected projects',destination:'work',avatar:'recruiter.webp'},
  {title:'Developer',detail:'Explore the technical stack',destination:'skills',avatar:'developer.webp'},
  {title:'Collaborator',detail:'Start a conversation',destination:'contact',avatar:'collaborator.webp'},
];
export default function VisitorIntro({onEnter}:{onEnter:(destination:Destination)=>void}) {
  return <main className="visitor-intro" aria-labelledby="visitor-title">
    <SignatureFlow intro/>
    <header className="visitor-brand"><span className="reo-intro-mark"><svg className="reo-intro-ring" viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="32" fill="none" stroke="currentColor" strokeWidth="1.5"/><path d="M36 0v7M36 65v7M0 36h7M65 36h7" stroke="currentColor"/></svg><img src={`${import.meta.env.BASE_URL}assets/reo-glossy-logo.png`} alt="" width="52" height="52"/></span><span>REO ANDOHUYAN<small>INDEPENDENT DEVELOPER / PORTFOLIO</small></span></header>
    <div className="visitor-content">
      <p className="experience-eyebrow">01 / CHOOSE YOUR EXPERIENCE</p>
      <h1 id="visitor-title">Who is <em>visiting?</em></h1>
      <p>Choose a path into my digital workspace. Every section remains available to everyone.</p>
      <div className="visitor-grid">{visitors.map((v,i)=><button className="visitor-card experience-control" key={v.title} onClick={()=>onEnter(v.destination)} type="button"><span className={`visitor-art visitor-art-${i}`}><small>0{i+1} / ACCESS</small><img className="visitor-avatar" src={`${import.meta.env.BASE_URL}assets/visitor-avatars/${v.avatar}`} alt="" width="448" height="448" loading="eager" decoding="async" fetchPriority="high" draggable={false}/><span className="visitor-arrow"><ArrowIcon/></span></span><strong>{v.title}</strong><span>{v.detail}</span></button>)}</div>
      <button type="button" className="visitor-skip experience-control" onClick={()=>onEnter('hero')}>Skip selection &amp; enter portfolio <ArrowIcon/></button>
    </div>
    <footer className="visitor-footer"><span>DESIGN / DEVELOP / CONNECT</span><span>NO ACCOUNT REQUIRED</span></footer>
  </main>;
}
