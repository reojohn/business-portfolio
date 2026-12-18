import React, {useCallback, useLayoutEffect, useState} from 'react';
import PortraitHero from './components/PortraitHero';
import PortfolioSections from './components/PortfolioSections';
import PortfolioMotion from './components/PortfolioMotion';
import VisitorIntro, {type Destination} from './components/VisitorIntro';
import VisitorWelcome from './components/VisitorWelcome';
import './components/Experience.css';

const visitKey = 'reo-visitor-intro-v1';
function shouldEnter() {
  if (window.location.hash || new URLSearchParams(window.location.search).get('record')==='1' || new URLSearchParams(window.location.search).get('diagnostics')==='1') return true;
  try { return sessionStorage.getItem(visitKey)==='entered'; } catch { return false; }
}
export default function App() {
  const [entered,setEntered] = useState(shouldEnter);
  const [destination,setDestination] = useState<Destination|null>(null);
  const [showWelcome,setShowWelcome] = useState(false);
  const dismissWelcome=useCallback(()=>setShowWelcome(false),[]);
  const enter = (next:Destination, welcome=true) => {
    try { sessionStorage.setItem(visitKey,'entered'); } catch {}
    setDestination(next);setShowWelcome(welcome);setEntered(true);
  };
  useLayoutEffect(()=>{
    if (!entered || !destination) return;
    const target=document.getElementById(destination);
    if (target) {
      target.scrollIntoView({behavior:'instant',block:'start'});
      const heading=target.querySelector<HTMLElement>('h1,h2');
      if(heading&&!showWelcome){heading.tabIndex=-1;heading.focus({preventScroll:true});}
    }
  },[entered,destination,showWelcome]);
  if(!entered) return <VisitorIntro onEnter={enter}/>;
  return <>
    <a className="skip-link" href="#about">Skip interactive portrait</a>
    <div className="hero-wrap">
      <PortraitHero />
    </div>
    <PortfolioSections />
    <PortfolioMotion />
    {showWelcome&&destination&&<VisitorWelcome destination={destination} onDismiss={dismissWelcome}/>}
  </>;
}
