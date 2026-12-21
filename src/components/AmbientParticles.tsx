import React, {useEffect,useRef} from 'react';

// Inspired by the supplied React Bits Particles component (drift, glow,
// depth and twinkle). Independent Canvas 2D implementation: no second WebGL
// context, connections, pointer listeners, or per-frame gradient creation.
const COUNT=108, TAU=Math.PI*2;
// Increase only spatial drift; keep the original twinkle and render budget.
const DRIFT_SPEED=1.6;
const COLORS=['#a72c4a','#df4165','#ff7393','#ffd3dc'];
function seeded(seed:number){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};}
const random=seeded(613);
const points=Array.from({length:COUNT},(_,i)=>{
  // Stratified field avoids clumps and gives the bright accents room to breathe.
  const col=i%12,row=Math.floor(i/12),z=random(),r=random();
  return {x:(col+.12+random()*.76)/12,y:(row+.12+random()*.76)/9,
    z,phase:random()*TAU,radius:.65+z*z*1.6,
    color:r<.35?0:r<.72?1:r<.94?2:3,
    alpha:.31+z*.45,velocity:2+z*5};
});
const wrap=(n:number)=>((n%1)+1)%1;

function makeRenderer(canvas:HTMLCanvasElement){
  const ctx=canvas.getContext('2d',{alpha:true});
  if(!ctx)return null;
  // Four small cached sprites. The bloom is baked once, not blurred every frame.
  const sprites=COLORS.map(color=>{
    const sprite=document.createElement('canvas');sprite.width=sprite.height=48;
    const s=sprite.getContext('2d')!;
    const g=s.createRadialGradient(24,24,0,24,24,24);
    g.addColorStop(0,color+'e8');g.addColorStop(.14,color+'a0');g.addColorStop(.32,color+'32');g.addColorStop(1,color+'00');
    s.fillStyle=g;s.fillRect(0,0,48,48);
    s.fillStyle=color;s.beginPath();s.arc(24,24,3.7,0,TAU);s.fill();
    return sprite;
  });
  return {draw(time:number,cw:number,ch:number){
    const w=canvas.width,h=canvas.height;
    const scale=w/cw;
    ctx.clearRect(0,0,w,h);
    const driftTime=time*DRIFT_SPEED;
    for(const p of points){
      const x=wrap(p.x+Math.sin(driftTime*.11+p.phase)*(.005+p.z*.011));
      const y=wrap(p.y-driftTime*p.velocity/ch);
      const edge=Math.min(1,y*20,(1-y)*20);
      const flicker=.86+.14*Math.sin(time*(.55+p.z*.3)+p.phase);
      const diameter=p.radius*2*scale;
      // Core plus soft, restrained halo; most stars are deliberately small.
      const size=diameter*5.8;
      ctx.globalAlpha=p.alpha*flicker*edge;
      ctx.drawImage(sprites[p.color],x*w-size/2,y*h-size/2,size,size);
    }
    ctx.globalAlpha=1;
  },dispose(){ctx.clearRect(0,0,canvas.width,canvas.height);}};
}

export default function AmbientParticles(){
  const hostRef=useRef<HTMLDivElement>(null),canvasRef=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const host=hostRef.current,canvas=canvasRef.current;
    if(!host||!canvas||!('IntersectionObserver' in window)||!('ResizeObserver' in window))return;
    const hero=document.getElementById('hero'),nexus=document.querySelector('.digital-nexus');
    const desktop=matchMedia('(min-width: 901px) and (hover: hover) and (pointer: fine)');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    if(new URLSearchParams(location.search).get('record')==='1')return;
    let renderer:ReturnType<typeof makeRenderer>=null;
    let failed=false,visible=false,heroVisible=!!hero,nexusVisible=false,frame=0,timer=0,last=0,time=0,cw=1,ch=1;
    const stop=()=>{if(frame)cancelAnimationFrame(frame);if(timer)window.clearTimeout(timer);frame=timer=0;last=0;};
    const resize=()=>{
      const w=cw=Math.max(1,host.clientWidth),h=ch=Math.max(1,host.clientHeight);
      // At most ~650k backing pixels regardless of display DPR or 4K resolution.
      const scale=Math.min(1,Math.sqrt(640000/Math.max(1,w*h)));
      const width=Math.max(1,Math.floor(w*scale)),height=Math.max(1,Math.floor(h*scale));
      if(canvas.width!==width)canvas.width=width;
      if(canvas.height!==height)canvas.height=height;
    };
    const canRun=()=>desktop.matches&&!reduced.matches&&visible&&!heroVisible&&!document.hidden&&!failed;
    // Background stars don't need a display-refresh-rate callback while
    // waiting for their next paint. Give the interactive Nexus extra headroom.
    const schedule=()=>{
      if(frame||timer)return;
      const interval=1000/(nexusVisible?16:24);
      const delay=last?Math.max(0,interval-(performance.now()-last)-9):0;
      if(delay>0)timer=window.setTimeout(()=>{timer=0;if(canRun())frame=requestAnimationFrame(tick);},delay);
      else frame=requestAnimationFrame(tick);
    };
    const tick=(now:number)=>{
      frame=0;
      if(!canRun()||!renderer){stop();host.dataset.particles='static';return;}
      const interval=1000/(nexusVisible?16:24);
      if(!last||now-last>=interval-2){time+=last?Math.min((now-last)/1000,.12):0;last=now;renderer.draw(time,cw,ch);}
      schedule();
    };
    const sync=()=>{
      if(!canRun()){stop();host.dataset.particles='static';return;}
      if(!renderer){try{renderer=makeRenderer(canvas);}catch{renderer=null;}
        if(!renderer){failed=true;host.dataset.particles='static';return;}}
      resize();renderer.draw(time,cw,ch);host.dataset.particles='animated';
      schedule();
    };
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){if(entry.target===hero)heroVisible=entry.isIntersecting;else if(entry.target===nexus)nexusVisible=entry.isIntersecting;else visible=entry.isIntersecting;}
      sync();
    });
    observer.observe(host);if(hero)observer.observe(hero);if(nexus)observer.observe(nexus);
    const sizes=new ResizeObserver(()=>{if(renderer&&canRun()){resize();renderer.draw(time,cw,ch);}});sizes.observe(host);
    desktop.addEventListener('change',sync);reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
    return ()=>{stop();observer.disconnect();sizes.disconnect();desktop.removeEventListener('change',sync);reduced.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);renderer?.dispose();};
  },[]);
  return <div className="reo-particle-shell" aria-hidden="true"><div className="reo-particle-viewport" ref={hostRef} data-particles="static">
    {/* Static first paint, mobile and reduced-motion fallback. No downloads. */}
    <svg className="reo-particle-fallback" viewBox="0 0 1000 600" preserveAspectRatio="none" focusable="false">
      {points.filter((_,i)=>i%2===0).map((p,i)=><g key={i} fill={COLORS[p.color]} opacity={p.alpha}><circle cx={p.x*1000} cy={p.y*600} r={p.radius*2.6} opacity=".12"/><circle cx={p.x*1000} cy={p.y*600} r={p.radius*.7}/></g>)}
    </svg><canvas ref={canvasRef} width={1} height={1} className="reo-particle-canvas"/>
  </div></div>;
}
