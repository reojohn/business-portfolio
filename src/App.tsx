import React, {useLayoutEffect, useState} from 'react';
import PortraitHero from './components/PortraitHero';
import PortfolioSections from './components/PortfolioSections';
import PortfolioMotion from './components/PortfolioMotion';
import VisitorIntro, {type Destination} from './components/VisitorIntro';
import './components/Experience.css';

const visitKey = 'reo-visitor-intro-v1';
function shouldEnter() {
  if (window.location.hash || new URLSearchParams(window.location.search).get('record')==='1' || new URLSearchParams(window.location.search).get('diagnostics')==='1') return true;
  try { return sessionStorage.getItem(visitKey)==='entered'; } catch { return false; }
}
export default function App() {
  const [entered,setEntered] = useState(shouldEnter);
  const [destination,setDestination] = useState<Destination|null>(null);
  const enter = (next:Destination) => {
    try { sessionStorage.setItem(visitKey,'entered'); } catch {}
    setDestination(next); setEntered(true);
  };
  useLayoutEffect(()=>{
    if (!entered || !destination) return;
    const target=document.getElementById(destination);
    if (target) {
      target.scrollIntoView({behavior:'instant',block:'start'});
      const heading=target.querySelector<HTMLElement>('h1,h2');
      if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
    }
  },[entered,destination]);
  if(!entered) return <VisitorIntro onEnter={enter}/>;
  return <>
    <a className="skip-link" href="#about">Skip interactive portrait</a>
    <div className="hero-wrap">
      <PortraitHero />
    </div>
    <PortfolioSections />
    <PortfolioMotion />
  </>;
}
