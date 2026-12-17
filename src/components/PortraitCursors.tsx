import React, { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import './PortraitCursors.css';

// Decorative, fictional collaboration cursors; no visitor tracking or live users.
const peers = [
  { name: 'Designer', avatar: 'designer.webp', comments: ["Design with intent", "Clean and thoughtful", "Make every pixel count", "Less, but better", "Clarity comes first", "Details shape design"], color: '#f08da8', side: 'left', duration: 8.6, phase: -0.8, route: [[.29,.19],[.39,.11],[.35,.25],[.28,.32],[.37,.21]] },
  { name: 'Developer', avatar: 'developer.webp', comments: ["Built through code", "Make ideas work", "Keep it efficient", "Think in systems", "Build, test, refine", "Code with purpose"], color: '#aebcfa', side: 'right', duration: 9.8, phase: -3.1, route: [[.29,.24],[.38,.13],[.32,.09],[.28,.28],[.39,.32]] },
  { name: 'Reviewer', avatar: 'reviewer.webp', comments: ["Details matter", "Check the edge cases", "Quality comes first", "Refine the experience", "Keep it accessible", "Test every detail"], color: '#e7bc92', side: 'left', duration: 10.4, phase: -5.2, route: [[.35,.43],[.29,.38],[.38,.48],[.34,.54],[.30,.44]] },
  { name: 'Explorer', avatar: 'explorer.webp', comments: ["Stay curious", "What if we try?", "Explore new ideas", "Never stop learning", "Challenge the limits", "Discover what is next"], color: '#9fd4c1', side: 'right', duration: 9.2, phase: -6.4, route: [[.34,.48],[.40,.39],[.30,.37],[.33,.54],[.40,.48]] },
] as const;

// Change the message only at the end of its existing fade cycle, when hidden.
// CSS owns movement and timing; no additional interval or animation loop.
function PeerMessage({ comments }: { comments: readonly string[] }) {
  const [index, setIndex] = useState(0);
  return <span className="portrait-peer-message" onAnimationIteration={event => {
    if (event.target === event.currentTarget && event.animationName === 'portrait-peer-comment') {
      setIndex(previous => (previous + 1) % comments.length);
    }
  }}><span>{comments[index]}</span></span>;
}

// Keep the exiting layer alive independently of the engine's morph timing.
// The CSS transition owns the visual motion; a single fallback timer handles
// transition cancellation, background tabs, and browsers that skip the event.
export default function PortraitCursors({ shown = true }: { shown?: boolean }) {
  const [retained, setRetained] = useState(shown);
  useEffect(() => {
    if (shown) { setRetained(true); return; }
    if (!retained) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRetained(false); return;
    }
    const timer = window.setTimeout(() => setRetained(false), 1200);
    return () => window.clearTimeout(timer);
  }, [shown, retained]);
  return shown || retained ? <PortraitCursorLayer exiting={!shown} onExitComplete={() => { if (!shown) setRetained(false); }} /> : null;
}

function PortraitCursorLayer({ exiting, onExitComplete }: { exiting: boolean; onExitComplete: () => void }) {
  const layer = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const [geometry, setGeometry] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = layer.current;
    const hero = el?.closest<HTMLElement>('#hero');
    if (!el || !hero) return;
    const update = () => {
      const { width, height } = el.getBoundingClientRect();
      setGeometry(old => old.width === width && old.height === height ? old : { width, height });
    };
    update();
    const size = new ResizeObserver(update);
    size.observe(el);
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .2 });
    io.observe(hero);
    const change = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', change);
    // The hero already supplies --hero-x/y for pointer parallax. Reuse those
    // values in CSS instead of registering a second pointer/animation loop.
    return () => {
      size.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange',change);
    };
  }, []);

  // Match the existing portrait renderer's photo projection rather than relying on viewport percentages.
  const {width:w,height:h}=geometry;
  const aspect=w/Math.max(h,1);
  const scale=Math.min(.94,aspect/1.15);
  const photoHeight=h*scale;
  const photoTop=aspect<.9 ? h*.525-photoHeight*.5 : h-photoHeight;
  const compact=w<=740;
  const active=visible && pageVisible;
  const bounds={left:w/2-photoHeight*.25,top:photoTop+photoHeight*.045,width:photoHeight*.5,height:photoHeight*.55};
  return <div ref={layer} className="portrait-peer-layer" data-running={active} data-exiting={exiting} data-ready={w>0&&h>0} aria-hidden="true"
    onTransitionEnd={event => { if (exiting && event.target === event.currentTarget && event.propertyName === 'opacity') onExitComplete(); }}>
    <div className="portrait-peer-selection" style={bounds}><i/><i/><i/><i/></div>
    {peers.map((peer,i)=>{
      const left=peer.side==='left';
      // Keep routes outside the central face and reserve room for name/comment labels.
      const edge = compact ? Math.min(w * .33, 120) : Math.min(w * .32, w <= 1050 ? 173 : 218);
      const direction = left ? -1 : 1;
      const route = compact && i < 2
        ? (left ? [[.30,.15],[.37,.30],[.34,.50],[.29,.40],[.37,.20]] : [[.30,.23],[.36,.43],[.29,.54],[.36,.25],[.30,.12]])
        : peer.route;
      const points = route.map(([px,py]) => ({
        x: Math.max(edge, Math.min(w-edge, w*.5+direction*px*photoHeight)),
        y: Math.max(70, Math.min(h-150, photoTop+photoHeight*py)),
      }));
      const {x,y} = points[0];
      const vars = {left:x, top:y, '--peer-color':peer.color, '--peer-delay':`${i*.12}s`, '--peer-phase':`${peer.phase}s`, '--peer-duration':`${peer.duration}s`, '--peer-entry':`${left?-28:28}px`} as CSSProperties;
      points.slice(1).forEach((point,k) => {
        Object.assign(vars, { [`--peer-x${k+1}`]:`${point.x-x}px`, [`--peer-y${k+1}`]:`${point.y-y}px` });
      });
      return <div key={peer.name} className="portrait-peer" data-side={peer.side} data-peer={i} style={vars}>
        <div className="portrait-peer-follow"><div className="portrait-peer-motion">
          <svg className="portrait-peer-pointer" viewBox="0 0 24 28" fill="none"><path d="M3 2 21 16 12 17 8 25 3 2Z" fill="currentColor" stroke="#fff3f5" strokeWidth="1.25" strokeLinejoin="round"/></svg>
          <span className="portrait-peer-label"><strong><span className="portrait-peer-avatar"><img src={`${import.meta.env.BASE_URL}assets/cursor-avatars/${peer.avatar}`} alt="" width={96} height={96} decoding="async" draggable={false} /><i className="portrait-peer-status" /></span>{peer.name}</strong><PeerMessage comments={peer.comments} /></span>
        </div></div>
      </div>;
    })}
    <span className="portrait-peer-demo">ILLUSTRATIVE CURSORS</span>
  </div>;
}
