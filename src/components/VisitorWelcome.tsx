import React, {useEffect,useLayoutEffect,useRef,useState} from 'react';
import ArrowIcon from './ArrowIcon';
import type {Destination} from './VisitorIntro';
import './VisitorWelcome.css';

type WelcomeIcon='projects'|'code'|'skills'|'journey'|'interests'|'ideas'|'contact';
type Highlight={icon:WelcomeIcon;label:string};
const greetings: Record<Destination,{role:string;message:string;action:string;highlights:Highlight[]}> = {
  hero: {
    role:'Guest',
    message:'Make yourself at home! Explore the projects, interests, and ideas behind this digital workspace, at your own pace.',
    action:'Explore portfolio',
    highlights:[{icon:'projects',label:'Projects'},{icon:'journey',label:'Journey'},{icon:'interests',label:'Interests'}],
  },
  work: {
    role:'Recruiter',
    message:'Glad you’re here. Take a closer look at selected projects, real-world solutions, and the skills behind them.',
    action:'Discover projects',
    highlights:[{icon:'projects',label:'Projects'},{icon:'code',label:'Solutions'},{icon:'skills',label:'Skills'}],
  },
  skills: {
    role:'Developer',
    message:'Great to meet a fellow builder! Discover the technologies, tools, and creative thinking that bring these projects to life.',
    action:'Explore the tech stack',
    highlights:[{icon:'code',label:'Code'},{icon:'skills',label:'Skills'},{icon:'projects',label:'Projects'}],
  },
  contact: {
    role:'Collaborator',
    message:'Happy to see you! Great ideas start with a conversation. Let’s explore what we could create together.',
    action:'Start a conversation',
    highlights:[{icon:'ideas',label:'Ideas'},{icon:'projects',label:'Projects'},{icon:'contact',label:'Contact'}],
  },
};

function HighlightIcon({icon}:{icon:WelcomeIcon}) {
  const paths:Record<WelcomeIcon,React.ReactNode>={
    projects:<><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></>,
    code:<><path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16"/></>,
    skills:<><path d="M5 20v-7m7 7V8m7 12V3"/></>,
    journey:<><circle cx="5" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M5 7v5a4 4 0 0 0 4 4h6a4 4 0 0 1 4 1"/></>,
    interests:<><path d="M12 20 4 12a5 5 0 0 1 8-6 5 5 0 0 1 8 6Z"/></>,
    ideas:<><path d="M9 18h6m-5 4h4m-5-7a6 6 0 1 1 6 0v2H9Z"/></>,
    contact:<><path d="M21 11a8 8 0 0 1-8 8H3l2-4a8 8 0 1 1 16-4Z"/><path d="M8 11h8m-8 3h5"/></>,
  };
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{paths[icon]}</svg>;
}

export default function VisitorWelcome({destination,onDismiss}:{destination:Destination;onDismiss:()=>void}) {
  const {role,message,action,highlights}=greetings[destination];
  const dialog=useRef<HTMLDialogElement>(null);
  const primary=useRef<HTMLButtonElement>(null);
  const dismissing=useRef(false);
  const backdropPress=useRef(false);
  const [closing,setClosing]=useState(false);

  useLayoutEffect(()=>{
    const el=dialog.current;
    if(!el)return;
    const root=document.documentElement,body=document.body;
    const rootOverflow=root.style.overflow,bodyOverflow=body.style.overflow;
    // Native modal provides focus containment, Escape support and an inert page.
    el.showModal();
    root.style.overflow='hidden';body.style.overflow='hidden';
    primary.current?.focus({preventScroll:true});
    return ()=>{
      if(el.open)el.close();
      root.style.overflow=rootOverflow;body.style.overflow=bodyOverflow;
    };
  },[]);
  useEffect(()=>{
    if(!closing)return;
    const timer=window.setTimeout(onDismiss,180);
    return ()=>window.clearTimeout(timer);
  },[closing,onDismiss]);
  const dismiss=()=>{
    if(dismissing.current)return;
    dismissing.current=true;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) onDismiss();
    else setClosing(true);
  };

  return <dialog
    ref={dialog}
    className="visitor-welcome"
    aria-labelledby="visitor-welcome-title"
    aria-describedby="visitor-welcome-message"
    data-closing={closing}
    onCancel={event=>{event.preventDefault();dismiss();}}
    onPointerDown={event=>{backdropPress.current=event.target===event.currentTarget&&event.button===0;}}
    onPointerCancel={()=>{backdropPress.current=false;}}
    onClick={event=>{
      // The dialog is a viewport-sized transparent hit area. Only a press
      // that starts AND ends outside the inner panel dismisses the welcome.
      const outside=event.target===event.currentTarget;
      const shouldDismiss=outside&&(backdropPress.current||event.detail===0);
      backdropPress.current=false;
      if(shouldDismiss)dismiss();
    }}
  >
    <div className="welcome-layout">
      <figure className="welcome-character">
        <div className="welcome-portrait">
          <img src={`${import.meta.env.BASE_URL}assets/welcome-guide.webp`} width={736} height={736} alt="" decoding="async" loading="eager" draggable={false}/>
          <span className="welcome-portrait-accent" aria-hidden="true"/>
        </div>
      </figure>
      <div className="welcome-content">
        <button type="button" className="welcome-close" aria-label="Dismiss welcome" onClick={dismiss}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18"/></svg>
        </button>
        <div className="welcome-brand">
          <img src={`${import.meta.env.BASE_URL}assets/reo-glossy-logo.png`} width={34} height={34} alt="" decoding="async" />
          <span>Portfolio</span>
        </div>
        <div className="welcome-greeting">
          <h1 id="visitor-welcome-title">Welcome,<br/><em>{role}.</em></h1>
          <p id="visitor-welcome-message">{message}</p>
        </div>
        <ul className="welcome-highlights" aria-label="Highlights for your visit">
          {highlights.map(({icon,label})=><li key={label}><span className="welcome-feature-icon"><HighlightIcon icon={icon}/></span><span>{label}</span></li>)}
        </ul>
        <div className="welcome-actions">
          <button type="button" ref={primary} className="welcome-continue" onClick={dismiss}>
            <span>{action}</span><ArrowIcon/>
          </button>
          <p>Every section is open to you.</p>
        </div>
      </div>
    </div>
  </dialog>;
}
