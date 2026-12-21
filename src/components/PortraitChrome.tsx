import NavbarTelemetry from './NavbarTelemetry';
import React from 'react';
import ArrowIcon from './ArrowIcon';
import SoundToggle from './SoundToggle';

// Static pixel wordmark: real text for assistive technology, artwork in CSS.
// No animated SVG subtree or pointer interaction in the particle hero.
const PixelCode = React.memo(function PixelCode() {
  return <em className="signature-pixel-code"><span className="signature-pixel-code-label">code.</span></em>;
});

export function PortraitChrome({ revealed, transition }: { revealed: boolean; transition: number }) {
  const showMechaRoles = !revealed && transition === 0;
  return <>
    <header className="top signature-nav split-wing-nav">
      <div className="split-wing-bridge" aria-hidden="true" />
      <NavbarTelemetry />
      <a className="brand" href="#hero" aria-label="Reo Andohuyan, home"><span className="monogram nav-avatar" aria-hidden="true"><img src={`${import.meta.env.BASE_URL}assets/reo-glossy-logo.png`} width={512} height={512} alt="" decoding="async" draggable={false} /></span><div className="split-wing-brand-copy"><span className="signature-name">REO ANDOHUYAN</span><small>Independent developer</small></div></a>
      <nav className="signature-links" aria-label="Hero navigation">
        <a href="#hero">Home</a><a href="#about">About</a><a href="#work">Work</a><a href="#skills">Skills</a><a href="#journey">Journey</a><a href="#top-picks">Picks</a><a href="#contact">Contact</a>
      </nav>
      <div className="ra-nav-actions"><SoundToggle /><a className="signature-github" href="https://github.com/reojohn" target="_blank" rel="noreferrer">GitHub <span aria-hidden="true"><ArrowIcon /></span></a></div>
    </header>
    <section className="intro">
      <div className="micro signature-kicker"><span aria-hidden="true" />01 / Digital identity</div>
      <h1>{revealed ? <>Hi, I am<br /><span className="signature-revealed-name">Reo Andohuyan</span></> : <>Behind<br />the <PixelCode /></>}</h1>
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
      <div className="signature-mecha-hud" data-roles-visible={showMechaRoles}>
        <span className="signature-mecha-figure" role="img" aria-label="White mecha silhouette" />
        <div className="signature-mecha-roles" aria-hidden={!showMechaRoles}>
          <div className="signature-mecha-wire signature-mecha-wire--developer" aria-hidden="true"><i /></div>
          <div className="signature-mecha-wire signature-mecha-wire--designer" aria-hidden="true"><i /></div>
          <span className="signature-mecha-role signature-mecha-role--developer">Developer</span>
          <span className="signature-mecha-role signature-mecha-role--designer">Designer</span>
        </div>
      </div>
      <a className="signature-scroll" href="#about"><span><strong>Explore portfolio</strong><small>SCROLL TO DISCOVER</small></span><span className="signature-scroll-icon" aria-hidden="true"><ArrowIcon direction="down" /></span></a>
    </div>
  </>;
}

// Decorative vector frame: no downloaded button image or runtime renderer.
function PortraitButtonFrame() {
  return <svg className="signature-button-frame" viewBox="0 0 264 72" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="reo-button-metal" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#fff1e7" /><stop offset=".17" stopColor="#ff9caf" /><stop offset=".43" stopColor="#8c2c47" /><stop offset=".65" stopColor="#d64a68" /><stop offset=".85" stopColor="#ffb0bd" /><stop offset="1" stopColor="#65162d" />
      </linearGradient>
      <linearGradient id="reo-button-face" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#bd3451" /><stop offset=".46" stopColor="#85213c" /><stop offset="1" stopColor="#401221" />
      </linearGradient>
      <linearGradient id="reo-button-gem" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#ffe6df" /><stop offset=".48" stopColor="#ff718f" /><stop offset="1" stopColor="#7c1734" />
      </linearGradient>
    </defs>
    <path d="M22 7H37L44 13H118L132 2L146 13H220L227 7H242Q242 21 259 24L251 30L262 36L251 42L259 48Q242 51 242 65H227L220 59H146L132 70L118 59H44L37 65H22Q22 51 5 48L13 42L2 36L13 30L5 24Q22 21 22 7Z" fill="#170d16" stroke="#381322" strokeWidth="1.4" />
    <path d="M24 9H36L43 15H119L132 4L145 15H221L228 9H240Q241 22 255 25L247 31L259 36L247 41L255 47Q241 50 240 63H228L221 57H145L132 68L119 57H43L36 63H24Q23 50 9 47L17 41L5 36L17 31L9 25Q23 22 24 9Z" fill="url(#reo-button-metal)" />
    <path className="signature-button-face" d="M28 13H34L41 19H121L132 12L143 19H223L230 13H236Q238 24 248 27L241 36L248 45Q238 48 236 59H230L223 53H143L132 60L121 53H41L34 59H28Q26 48 16 45L23 36L16 27Q26 24 28 13Z" fill="url(#reo-button-face)" stroke="#f2a5b366" strokeWidth=".8" />
    <path d="M30 16H34L40 22H119M145 22H224L230 16H234M30 56H34L40 50H119M145 50H224L230 56H234" fill="none" stroke="#ffb6c344" strokeWidth=".75" />
    <g fill="url(#reo-button-gem)" stroke="#78233a" strokeWidth=".8">
      <path d="M132 5L143 15L132 25L121 15Z"/><path d="M132 47L143 57L132 67L121 57Z"/>
      <path d="M14 25L25 36L14 47L3 36Z"/><path d="M250 25L261 36L250 47L239 36Z"/>
    </g>
    <g fill="#401221" stroke="#ffccd6" strokeWidth=".75">
      <path d="M132 10L137 15L132 20L127 15Z"/><path d="M132 52L137 57L132 62L127 57Z"/>
      <path d="M14 31L19 36L14 41L9 36Z"/><path d="M250 31L255 36L250 41L245 36Z"/>
    </g>
  </svg>;
}

export function PortraitControls({ enabled, revealed, transition, onToggle }: { enabled: boolean; revealed: boolean; transition: number; onToggle: () => void }) {
  const label = transition === 1 ? 'Revealing…' : transition === -1 ? 'Reassembling…' : revealed ? 'Back to dots' : 'Reveal portrait';
  return <div id="bar">
    <button id="toggle" disabled={!enabled} aria-pressed={revealed} onClick={onToggle}><PortraitButtonFrame /><span className="signature-button-label">{label}</span><span className="signature-button-icon" aria-hidden="true"><ArrowIcon direction={revealed ? 'back' : 'up-right'} /></span></button>
    <span id="hint">{revealed ? 'RETURN TO PARTICLE FORM' : 'FROM PARTICLES TO PERSON'}</span>
  </div>;
}
