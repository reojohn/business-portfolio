import React, {useCallback, useEffect, useRef, useState} from 'react';
import './MetalProfileCard.css';

// Outline derived from the existing 1084 x 1451 PNG's alpha channel.
// Each segment becomes a solid side face rather than a rectangular backing.
const W = 1084, H = 1451;
const outline = [
  [969,16],[1060,109],[1059,1381],[1008,1431],[845,1430],
  [725,1304],[725,1192],[711,1191],[706,1193],[707,1298],
  [824,1420],[820,1432],[658,1432],[646,1420],[196,1423],
  [190,1429],[84,1429],[40,1381],[40,1177],[85,1125],
  [158,1124],[158,965],[133,964],[57,873],[57,671],[63,663],
  [43,646],[42,405],[94,399],[52,353],[53,85],[106,32],
  [196,32],[243,79],[460,79],[508,31],[683,31],[687,110],
  [783,110],[788,104],[790,12],[963,11],
] as const;
const percent = (v: number, total: number) => `${(100 * v / total).toFixed(4)}%`;
const clipOutline = `polygon(${outline.map(([x, y]) => `${percent(x,W)} ${percent(y,H)}`).join(',')})`;
// The rear face is rotated 180 degrees inside the mesh, so mirror the
// local silhouette first to keep it perfectly aligned with the metal sides.
const backOutline = `polygon(${outline.map(([x, y]) => `${percent(W-x,W)} ${percent(y,H)}`).join(',')})`;
const edges = outline.map(([x,y], index) => {
  const [tx,ty] = outline[(index + 1) % outline.length];
  const dx=tx-x, dy=ty-y, length=Math.hypot(dx,dy);
  // Clockwise contour: the outward normal is (dy, -dx). Cooler
  // bright steel on the lit side, darker gunmetal on the opposite side.
  const light=(1 + (dy/length)*-.45 + (-dx/length)*-.65)/2;
  return {
    left:percent(x,W), top:percent(y,H),
    width:`calc(${percent(length,W)} + 0.25px)`,
    '--metal-edge-angle':`${Math.atan2(dy,dx)*180/Math.PI}deg`,
    '--metal-edge-highlight':`hsl(340 12% ${65+28*light}%)`,
    '--metal-edge-body':`hsl(330 7% ${30+36*light}%)`,
  } as React.CSSProperties;
});

const motionQuery = '(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)';
const clampUnit = (value: number) => Math.min(1, Math.max(0,value));
export function metalCardPose(x:number, y:number, rect:Pick<DOMRect,'left'|'top'|'width'|'height'>) {
  const u=clampUnit((x-rect.left)/Math.max(1,rect.width));
  const v=clampUnit((y-rect.top)/Math.max(1,rect.height));
  return {rx:(.5-v)*42, ry:(u-.5)*56};
}

export default function MetalProfileCard() {
  const card = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const eligible = useRef(false);
  const frame = useRef(0);
  const cursor = useRef({x:0,y:0});
  const flipUntil = useRef(0);
  const [flipped, setFlipped] = useState(false);

  const reset = useCallback(() => {
    if(frame.current) cancelAnimationFrame(frame.current);
    frame.current=0;
    card.current?.removeAttribute('data-tilting');
    scene.current?.style.removeProperty('--metal-rx');
    scene.current?.style.removeProperty('--metal-ry');
  }, []);

  useEffect(() => {
    const media=window.matchMedia(motionQuery);
    const sync=() => {eligible.current=media.matches; if(!media.matches) reset();};
    const onVisibility=() => {if(document.hidden) reset();};
    sync();
    media.addEventListener('change',sync);
    window.addEventListener('blur',reset);
    document.addEventListener('visibilitychange',onVisibility);
    return () => {
      media.removeEventListener('change',sync);
      window.removeEventListener('blur',reset);
      document.removeEventListener('visibilitychange',onVisibility);
      reset();
    };
  },[reset]);

  const move = (event:React.PointerEvent<HTMLElement>) => {
    if(!eligible.current || event.pointerType === 'touch' || performance.now() < flipUntil.current) return;
    cursor.current={x:event.clientX, y:event.clientY};
    if(frame.current) return;
    // At most one transform write per animation frame. No continuous loop,
    // no React rendering while moving and no measurement of the moving face.
    frame.current=requestAnimationFrame(()=>{
      frame.current=0;
      const el=card.current, surface=scene.current;
      if(!el || !surface || !eligible.current || performance.now() < flipUntil.current) return;
      const {rx,ry}=metalCardPose(cursor.current.x,cursor.current.y,el.getBoundingClientRect());
      surface.style.setProperty('--metal-rx',`${rx.toFixed(2)}deg`);
      surface.style.setProperty('--metal-ry',`${ry.toFixed(2)}deg`);
      el.setAttribute('data-tilting','true');
    });
  };

  const flip = () => {
    reset();
    // Let the independent local rotation finish without hover competing
    // with it. No intervals, polling or extra animation loop.
    flipUntil.current=performance.now()+900;
    setFlipped(value=>!value);
  };

  const src = `${import.meta.env.BASE_URL}assets/crimson-profile-card.png`;
  return (
    <figure
      className="about-metal-profile"
      ref={card}
      data-flipped={flipped}
      onPointerEnter={move}
      onPointerMove={move}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      <div className="metal-profile-scene" ref={scene} style={{
        '--metal-outline':clipOutline,
        '--metal-back-outline':backOutline,
        '--metal-art':`url("${src}")`,
      } as React.CSSProperties}>
        <div className="metal-profile-rotator">
          <div className="metal-profile-back" aria-hidden="true">
            <div className="metal-profile-back-design">
              <img className="metal-profile-back-logo"
                src={`${import.meta.env.BASE_URL}assets/reo-profile-wolf-logo.png`}
                width={512} height={512} alt="" decoding="async" loading="lazy" draggable={false}/>
              <strong>REO ANDOHUYAN</strong>
              <span>DEVELOPER PORTFOLIO</span>
            </div>
          </div>
          {edges.map((edge,i)=><span className="metal-profile-edge" style={edge} key={i} aria-hidden="true"/>)}
          <img className="metal-profile-face" src={src} width={W} height={H}
            alt="Reo Andohuyan — Indie Developer, Designer, Student Builder. Crimson creative systems profile ID."
            aria-hidden={flipped}
            decoding="async" loading="lazy" draggable={false}/>
          <span className="metal-profile-foil" aria-hidden="true"/>
        </div>
      </div>
      <button type="button" className="metal-profile-flip-control"
        aria-label="Show reverse of profile card" aria-pressed={flipped}
        title={flipped?'Flip to front':'Flip card'} onClick={flip}/>
      <figcaption className="metal-profile-flip-hint" aria-hidden="true">
        <span aria-hidden="true">↻</span> {flipped?'Flip to front':'Flip card'}
      </figcaption>
    </figure>
  );
}
