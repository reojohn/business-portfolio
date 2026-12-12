import React from 'react';
import ArrowIcon from './ArrowIcon';
import SoundToggle from './SoundToggle';

export function PortraitChrome({ revealed }: { revealed: boolean }) {
  return <>
    <header className="top signature-nav">
      <a className="brand" href="#hero" aria-label="Reo Andohuyan, home"><span className="monogram nav-avatar" aria-hidden="true"><img src={`${import.meta.env.BASE_URL}assets/reo-glossy-logo.png`} width={512} height={512} alt="" decoding="async" draggable={false} /></span><span className="signature-name">Reo Andohuyan</span></a>
      <nav className="signature-links" aria-label="Hero navigation">
        <a href="#hero">Home</a><a href="#about">About</a><a href="#work">Work</a><a href="#skills">Skills</a><a href="#journey">Journey</a><a href="#top-picks">Picks</a><a href="#contact">Contact</a>
      </nav>
      <div className="ra-nav-actions"><SoundToggle /><a className="signature-github" href="https://github.com/reojohn" target="_blank" rel="noreferrer">GitHub <span aria-hidden="true"><ArrowIcon /></span></a></div>
    </header>
    <section className="intro">
      <div className="micro signature-kicker"><span aria-hidden="true" />01 / Digital identity</div>
      <h1>{revealed ? <>Hi, I am<br /><span className="signature-revealed-name">Reo Andohuyan</span></> : <>Behind<br />the <em className="signature-glitch" data-text="code."><span>code.</span></em></>}</h1>
      <p>A portrait of the person behind the pixels.</p>
      <div className="signature-intro-rule" aria-hidden="true" />
    </section>
    <div className="sideindex" aria-hidden="true">
      <div className="signature-state-label">FORM / 0{revealed ? '2' : '1'}</div>
      <b id="modeIndex" key={revealed ? '02' : '01'}>{revealed ? '02' : '01'}</b>
      <span id="modeLabel">{revealed ? 'PORTRAIT FORM' : 'PARTICLE FORM'}</span>
      <div className="signature-state-track"><i /><i /></div>
      <div className="signature-state-caption">01 — 02</div>
    </div>
    <div className="bottom">
      <div className="signature-footer-left"><div className="micro status" id="status">{revealed ? 'Portrait revealed' : 'Interactive portrait'}</div><div className="micro signature-footer-sub" id="guide">{revealed ? 'Creative development' : 'Move your cursor to explore'}</div></div>
      <a className="signature-scroll" href="#about"><span><strong>Explore portfolio</strong><small>SCROLL TO DISCOVER</small></span><span className="signature-scroll-icon" aria-hidden="true"><ArrowIcon direction="down" /></span></a>
    </div>
  </>;
}

export function PortraitControls({ enabled, revealed, transition, onToggle }: { enabled: boolean; revealed: boolean; transition: number; onToggle: () => void }) {
  const label = transition === 1 ? 'Revealing…' : transition === -1 ? 'Reassembling…' : revealed ? 'Back to dots' : 'Reveal portrait';
  return <div id="bar">
    <button id="toggle" disabled={!enabled} aria-pressed={revealed} onClick={onToggle}><span className="signature-button-label">{label}</span><span className="signature-button-icon" aria-hidden="true"><ArrowIcon direction={revealed ? 'back' : 'up-right'} /></span></button>
    <span id="hint">{revealed ? 'RETURN TO PARTICLE FORM' : 'FROM PARTICLES TO PERSON'}</span>
  </div>;
}
