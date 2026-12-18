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

// One small activity is mounted at a time. All animated content is illustrative;
// the Python is not executed and the design tools are decorative SVGs.
const activityTitles=['Design canvas','main.py','Review checklist','Explore ideas'] as const;
function PeerActivity({peer}: {peer:number}) {
  return <span className="portrait-peer-activity" data-activity={peer}>
    <span className="portrait-activity-header">
      <span className="portrait-activity-indicator" aria-hidden="true"/>
      <span>{activityTitles[peer]}</span>
    </span>
    {peer===1?<span className="portrait-activity-code">
      <span className="portrait-code-line" style={{'--chars':12,'--type-delay':'.35s','--type-time':'1.25s'} as CSSProperties}><span className="portrait-code-keyword">def</span> <span className="portrait-code-function">build</span>():</span>
      <span className="portrait-code-line" style={{'--chars':14,'--type-delay':'1.75s','--type-time':'1.45s'} as CSSProperties}>{'    x = '}<span className="portrait-code-string">"idea"</span></span>
      <span className="portrait-code-line" style={{'--chars':12,'--type-delay':'3.35s','--type-time':'1.25s'} as CSSProperties}>{'    '}<span className="portrait-code-keyword">return</span>{' x'}<i className="portrait-code-caret"/></span>
    </span>:peer===0?<svg className="portrait-activity-design" viewBox="0 0 162 66" fill="none" aria-hidden="true" focusable="false">
      <rect x="5" y="5" width="112" height="56" rx="3" fill="#201722" stroke="#775262" strokeWidth=".8"/>
      <rect className="portrait-design-outline" x="10" y="10" width="102" height="46" rx="2" stroke="currentColor" strokeDasharray="3 2" strokeWidth=".8"/>
      <rect className="portrait-design-header" x="15" y="15" width="92" height="10" rx="2" fill="#b65e82"/>
      <g className="portrait-design-blocks">
        <rect x="15" y="30" width="43" height="20" rx="2" fill="#623149"/>
        <rect x="63" y="30" width="44" height="20" rx="2" fill="#3c2b40"/>
        <path d="M20 36h24m-24 5h15m33-5h26m-26 5h15" stroke="#eab3c4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/>
      </g>
      <g className="portrait-design-handles" fill="#ffe0eb">
        <rect x="8.5" y="8.5" width="3" height="3"/><rect x="110.5" y="8.5" width="3" height="3"/>
        <rect x="8.5" y="54.5" width="3" height="3"/><rect x="110.5" y="54.5" width="3" height="3"/>
      </g>
      <g className="portrait-design-palette">
        <rect x="128" y="10" width="25" height="13" rx="2" fill="#f08da8"/>
        <rect x="128" y="27" width="25" height="13" rx="2" fill="#b65e82"/>
        <rect x="128" y="44" width="25" height="13" rx="2" fill="#623149"/>
        <rect className="portrait-design-swatch" x="126.5" y="8.5" width="28" height="16" rx="3" stroke="#ffd9e5" strokeWidth=".8"/>
      </g>
      <path className="portrait-design-mini-pointer" d="m99 39 4 14 3-5 6-1-13-8Z" fill="#fff3f5" stroke="#68384d" strokeWidth=".8" strokeLinejoin="round"/>
    </svg>:peer===2?<span className="portrait-activity-review">
      {['Layout','Accessibility','Performance'].map((text,i)=><span className="portrait-review-row" key={text} style={{'--check-delay':`${.65+i*.9}s`} as CSSProperties}>
        <svg viewBox="0 0 18 18" width="13" height="13" fill="none" aria-hidden="true"><rect x="2" y="2" width="14" height="14" rx="3" stroke="currentColor" strokeWidth="1.1"/><path className="portrait-review-tick" d="m5 9 2.7 2.5L13 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" pathLength="1"/></svg>{text}
      </span>)}
    </span>:<svg className="portrait-activity-explore" viewBox="0 0 162 66" fill="none" aria-hidden="true" focusable="false">
      <path d="M22 17 80 32 139 12M80 32 31 54M80 32 134 54" stroke="#477d73" strokeWidth="1.25"/>
      <path className="portrait-explore-path" d="M22 17 80 32 139 12M80 32 31 54M80 32 134 54" stroke="currentColor" strokeWidth="1.4" strokeDasharray="8 140" strokeLinecap="round"/>
      <g fill="#1d3431" stroke="currentColor" strokeWidth="1">
        <circle cx="22" cy="17" r="7"/><circle cx="139" cy="12" r="6"/><circle cx="31" cy="54" r="6"/><circle cx="134" cy="54" r="7"/>
        <circle cx="80" cy="32" r="10"/>
      </g>
      <circle className="portrait-explore-core" cx="80" cy="32" r="4" fill="currentColor"/>
      <circle cx="22" cy="17" r="2" fill="currentColor"/><circle cx="139" cy="12" r="2" fill="currentColor"/>
      <circle cx="31" cy="54" r="2" fill="currentColor"/><circle cx="134" cy="54" r="2" fill="currentColor"/>
      <circle className="portrait-explore-ring" cx="80" cy="32" r="17" stroke="currentColor" opacity=".3"/>
    </svg>}
  </span>;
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
  const [activityPeer, setActivityPeer] = useState(1);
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
  const ready=w>0&&h>0;
  // On phones the existing two-cursor composition stays intact. A single
  // low-frequency timeout alternates activities; CSS paints the actual motion.
  const currentActivity=compact&&activityPeer>1?1:activityPeer;
  useEffect(()=>{
    if(!active||exiting||!ready||window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const order=compact?[1,0]:[1,0,2,3];
    const timer=window.setTimeout(()=>{
      setActivityPeer(order[(order.indexOf(currentActivity)+1)%order.length]);
    },7000);
    return ()=>window.clearTimeout(timer);
  },[active,exiting,ready,compact,currentActivity]);
  const sidecar=!compact&&w>=1200&&w*.5-.40*photoHeight>=410;
  // Separate the upper and lower cursor lanes so an open activity cannot
  // collide with the next cursor's thought bubble. The original waypoints
  // still provide motion inside each lane.
  const stackGap=sidecar?145:w<=1050?184:212;
  const tailRoom=w<=1050?186:224;
  const bottomLimit=Math.max(70,h-tailRoom);
  const topLimit=Math.max(70,Math.min(h*(sidecar ? .29 : .26),bottomLimit-stackGap));
  const lowerLimit=Math.min(bottomLimit,topLimit+stackGap);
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
        y: compact
          ? Math.max(70,Math.min(h-188,photoTop+photoHeight*py))
          : i<2
            ? Math.max(70,Math.min(topLimit,photoTop+photoHeight*py))
            : Math.max(lowerLimit,Math.min(bottomLimit,photoTop+photoHeight*py)),
      }));
      const {x,y} = points[0];
      const vars = {left:x, top:y, '--peer-color':peer.color, '--peer-delay':`${i*.12}s`, '--peer-phase':`${peer.phase}s`, '--peer-duration':`${peer.duration}s`, '--peer-entry':`${left?-28:28}px`} as CSSProperties;
      points.slice(1).forEach((point,k) => {
        Object.assign(vars, { [`--peer-x${k+1}`]:`${point.x-x}px`, [`--peer-y${k+1}`]:`${point.y-y}px` });
      });
      return <div key={peer.name} className="portrait-peer" data-side={peer.side} data-peer={i} data-activity-sidecar={sidecar&&i<2} style={vars}>
        <div className="portrait-peer-follow"><div className="portrait-peer-motion">
          <svg className="portrait-peer-pointer" viewBox="0 0 24 28" fill="none"><path d="M3 2 21 16 12 17 8 25 3 2Z" fill="currentColor" stroke="#fff3f5" strokeWidth="1.25" strokeLinejoin="round"/></svg>
          <span className="portrait-peer-label"><strong><span className="portrait-peer-avatar"><img src={`${import.meta.env.BASE_URL}assets/cursor-avatars/${peer.avatar}`} alt="" width={96} height={96} decoding="async" draggable={false} /><i className="portrait-peer-status" /></span>{peer.name}</strong><PeerMessage comments={peer.comments} />{currentActivity===i&&(active||exiting)&&<PeerActivity peer={i}/>}</span>
        </div></div>
      </div>;
    })}
    <span className="portrait-peer-demo">ILLUSTRATIVE CURSORS</span>
  </div>;
}
