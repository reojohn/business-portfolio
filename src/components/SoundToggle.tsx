import React, { useSyncExternalStore } from 'react';
import { getSoundEnabled, subscribeSound, setSoundEnabled, recording } from './heroAudio';
import './SoundToggle.css';
export default function SoundToggle() {
  const on = useSyncExternalStore(subscribeSound, getSoundEnabled, getSoundEnabled);
  return <button type="button" className="ra-sound-toggle" aria-label={recording ? 'Sound disabled in recording mode' : on ? 'Mute sound effects' : 'Enable sound effects'} aria-pressed={on} title={recording ? 'Sound disabled in recording mode' : on ? 'Sound enabled — mute' : 'Sound muted — enable'} disabled={recording} onClick={() => setSoundEnabled(!on)}>
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      {on ? <><path d="M15 9a4 4 0 0 1 0 6"/><path d="M18 5a9 9 0 0 1 0 14"/></> : <path d="m16 9 5 6m0-6-5 6"/>}
    </svg>
    <span className="split-wing-wave" aria-hidden="true">
      {[5, 12, 19, 14, 7, 12, 18, 10, 5].map((height, i) => <i key={i} style={{height: height + 'px', animationDelay: (i * -0.13) + 's'}} />)}
    </span>
  </button>;
}
