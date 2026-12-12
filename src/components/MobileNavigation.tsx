import React, {useEffect, useRef, useState} from 'react';
import ArrowIcon from './ArrowIcon';

const mobileQuery = '(max-width: 740px), (max-width: 900px) and (max-height: 480px) and (orientation: landscape)';
const descriptions = ['Digital identity','The person behind the pixels','Selected projects','Technical toolkit','Development chapters','Featured projects','Start a conversation'];
const destinations = [
  ['hero','Home','M3 10 12 3l9 7v11h-6v-7H9v7H3z'],
  ['about','About','M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21v-2a8 8 0 0 1 16 0v2'],
  ['work','Work','M3 7h18v14H3z M8 7V3h8v4 M3 13h18'],
  ['skills','Skills','m8 6-6 6 6 6m8-12 6 6-6 6m-2-14-4 16'],
  ['journey','Journey','M5 3v12m0 0a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM5 9h9a5 5 0 0 0 5-5V3m-3 3 3-3 3 3'],
  ['top-picks','Picks','m12 3 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'],
  ['contact','Contact','M3 5h18v14H3z M3 6l9 7 9-7'],
] as const;

export default function MobileNavigation(){
  const drawer=useRef<HTMLDialogElement>(null);
  const [open,setOpen]=useState(false);
  const close=()=>drawer.current?.close();
  useEffect(()=>{
    const media=window.matchMedia(mobileQuery);
    const onResize=()=>{if(!media.matches&&drawer.current?.open)drawer.current.close();};
    media.addEventListener('change',onResize);
    return()=>media.removeEventListener('change',onResize);
  },[]);
  return <>
    <button type="button" className="mobile-menu-toggle" aria-label="Open navigation menu" aria-expanded={open} aria-controls="mobile-navigation-drawer" onClick={()=>{if(drawer.current&&!drawer.current.open){drawer.current.showModal();setOpen(true);}}}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
    </button>
    <dialog ref={drawer} id="mobile-navigation-drawer" className="mobile-navigation-drawer" aria-labelledby="mobile-navigation-title" onClose={()=>setOpen(false)} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}}}>
      <div className="mobile-drawer-head"><img src={`${import.meta.env.BASE_URL}assets/reo-glossy-logo.png`} width="40" height="40" alt=""/><div><strong id="mobile-navigation-title">REO ANDOHUYAN</strong><small>INDEPENDENT DEVELOPER</small></div><button type="button" className="mobile-drawer-close" aria-label="Close navigation menu" onClick={close} autoFocus><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>
      <div className="mobile-drawer-label"><span>EXPLORE THE PORTFOLIO</span><small>07 / SECTIONS</small></div>
      <nav className="mobile-drawer-links" aria-label="Portfolio sections">{destinations.map(([id,label,path],i)=><a key={id} href={`#${id}`} onClick={close}><span className="mobile-drawer-icon-frame"><svg className="mobile-drawer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={path}/></svg></span><span className="mobile-drawer-copy"><strong>{label}</strong><small>{descriptions[i]}</small></span><span className="mobile-drawer-index" aria-hidden="true">0{i+1}</span></a>)}</nav>
      <div className="mobile-drawer-footer"><a href="https://github.com/reojohn" target="_blank" rel="noreferrer" onClick={close}><span className="mobile-drawer-github-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d="M9 19c-4 1.5-4-2.5-6-3m12 6v-4a3.5 3.5 0 0 0-1-2.7c3.3-.4 6.7-1.6 6.7-7.3A5.6 5.6 0 0 0 19.2 4 5.2 5.2 0 0 0 19 0s-1.3-.4-4 1.5a13.7 13.7 0 0 0-6 0C6.3-.4 5 0 5 0a5.2 5.2 0 0 0-.2 4A5.6 5.6 0 0 0 3.3 8c0 5.7 3.4 6.9 6.7 7.3A3.5 3.5 0 0 0 9 18v4" transform="translate(0 1) scale(1 .92)"/></svg></span><span className="mobile-drawer-copy"><strong>GitHub</strong><small>Explore my source code</small></span><ArrowIcon/></a><small><span>DESIGN / DEVELOP / CONNECT</span><span aria-hidden="true">R / 01</span></small></div>
    </dialog>
  </>;
}
