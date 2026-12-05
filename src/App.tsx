import React from 'react';
import PortraitHero from './components/PortraitHero';
import PortfolioSections from './components/PortfolioSections';
import PortfolioMotion from './components/PortfolioMotion';

export default function App() {
  return <>
    <a className="skip-link" href="#about">Skip interactive portrait</a>
    <div className="hero-wrap">
      <PortraitHero />
    </div>
    <PortfolioSections />
    <PortfolioMotion />
  </>;
}
