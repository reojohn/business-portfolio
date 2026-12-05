import React, { useEffect, useRef, useState } from 'react';
import { Orb } from '@yogesharc/thinking-orbs';
import './HeroThinkingOrb.css';

type OrbProps = { revealed: boolean; transition: number };
type Profile = { size: number; density: number; reduced: boolean; recording: boolean };

function readProfile(): Profile {
  const mobile = window.matchMedia('(max-width: 600px)').matches;
  const compact = window.matchMedia('(max-width: 900px), (max-height: 560px)').matches;
  const recording = new URLSearchParams(window.location.search).get('record') === '1';
  return {
    size: mobile ? 48 : compact ? 64 : 110,
    density: recording ? 0.45 : mobile ? 0.55 : compact ? 0.65 : 0.8,
    reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    recording,
  };
}

// A decorative companion to the portrait; never drives the original renderer.
export default function HeroThinkingOrb({ revealed, transition }: OrbProps) {
  const host = useRef<HTMLDivElement>(null);
  const [profile, setProfile] = useState(readProfile);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);

  useEffect(() => {
    const queries = ['(max-width: 600px)', '(max-width: 900px), (max-height: 560px)', '(prefers-reduced-motion: reduce)'].map(q => window.matchMedia(q));
    const onProfile = () => setProfile(readProfile());
    const onVisibility = () => setPageVisible(!document.hidden);
    queries.forEach(q => q.addEventListener('change', onProfile));
    document.addEventListener('visibilitychange', onVisibility);
    onProfile();
    onVisibility();
    const node = host.current;
    // Without IntersectionObserver, leave the decorative animation paused.
    const observer = node && typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio >= 0.5), { threshold: [0, 0.5] })
      : null;
    if (node) observer?.observe(node);
    return () => {
      observer?.disconnect();
      queries.forEach(q => q.removeEventListener('change', onProfile));
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const settled = revealed && transition === 0;
  const paused = settled || !visible || !pageVisible || profile.reduced || profile.recording;
  return <div ref={host} className="hero-thinking-orb" aria-hidden="true"
    data-orb-paused={paused} data-orb-state={settled ? 'idle' : 'compacting'}
    style={{ '--orb-size': `${profile.size}px` } as React.CSSProperties}>
    <Orb state={settled ? 'idle' : 'compacting'} variant={settled ? 'default' : 'fuse'}
      size={profile.size} density={profile.density} speed={transition ? 1.1 : 0.85}
      paused={paused} className="hero-thinking-orb-dots" />
  </div>;
}
