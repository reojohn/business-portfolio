import React from 'react';
import ArrowIcon from './ArrowIcon';
import AmbientParticles from './AmbientParticles';

// Preserve the intro; ambient particles begin inside the main portfolio.
export function SignatureFlow({intro=false}:{intro?:boolean}) {
  if (!intro) return <AmbientParticles/>;
  const d = 'M-80 185 C210 185 170 25 410 25 S590 235 810 235 S1040 65 1510 65';
  return <svg className="reo-flow-intro" viewBox="0 0 1440 270" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path d={d} fill="none" stroke="#dc143c" strokeWidth="20" opacity=".055" vectorEffect="non-scaling-stroke"/>
    <path d={d} fill="none" stroke="#eb345b" strokeWidth="6" opacity=".13" vectorEffect="non-scaling-stroke"/>
    <path d={d} fill="none" stroke="#ff5277" strokeWidth="1.4" opacity=".66" vectorEffect="non-scaling-stroke"/>
    <path d={d} fill="none" stroke="#ffb1c3" strokeWidth=".65" strokeDasharray="2 70" opacity=".65" vectorEffect="non-scaling-stroke"/>
  </svg>;
}

export function SignaturePlate({projectCount}:{projectCount:number}) {
  return <aside className="reo-plate" aria-label="Portfolio index">
    <details>
      <summary><span className="reo-plate-logo"><img src={`${import.meta.env.BASE_URL}assets/reo-glossy-logo.png`} width="64" height="64" alt="" decoding="async"/></span><span className="reo-plate-title"><small>REO / SIGNATURE INDEX</small><strong>Everything connects.</strong><span>Open the archive map</span></span><span className="reo-plate-toggle" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 12h14M12 5v14"/></svg></span></summary>
      <div className="reo-plate-content">
        <a href="#work"><small>01 / BUILD</small><strong>{String(projectCount).padStart(2,'0')}</strong><span>Projects <ArrowIcon/></span></a>
        <a href="#skills"><small>02 / TOOLKIT</small><strong>06</strong><span>Skill domains <ArrowIcon/></span></a>
        <a href="#journey"><small>03 / EVOLVE</small><strong>03</strong><span>Journey chapters <ArrowIcon/></span></a>
      </div>
    </details>
  </aside>;
}
