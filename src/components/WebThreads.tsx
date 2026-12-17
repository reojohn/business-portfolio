import React, { useEffect, useRef } from 'react';

// Adapted from the user-supplied React Bits WebThreads source: mirrored
// sine waves converge at a pinch. Canvas 2D replaces the full-screen shader
// to keep the portrait's WebGL engine independent. Five non-interactive strands.
const TAU=Math.PI*2;
function wave(x:number,i:number,phase:number){
  const dx=x-.5,side=dx<0?-1:1;
  return .5+.15*(1+i*.85)*Math.abs(dx)*Math.sin(x*7+(phase+i*TAU/5)*side);
}

// Same wave geometry as the animated renderer. Static, no filters, timers or image requests.
const fallbackPaths = Array.from({length:5}, (_,i) => {
  return Array.from({length:81},(_,j)=>{
    const x=j/80,y=wave(x,i,1.6);
    return `${j?'L':'M'}${(x*1000).toFixed(1)} ${(y*600).toFixed(1)}`;
  }).join(' ');
});

function makeRenderer(canvas:HTMLCanvasElement){
  const ctx=canvas.getContext('2d',{alpha:true});
  if(!ctx)return null;
  const palette=['#e42a51','#ed3b5d','#ff5278','#ff6688','#ff91a9'];
  let cachedW=0,cachedH=0, gradients:CanvasGradient[]=[];
  return {draw(phase:number,width:number,height:number){
    ctx.clearRect(0,0,width,height);
    // Scale the strokes to CSS pixels, even on the bounded-resolution canvas.
    const scale=width/Math.max(1,canvas.clientWidth);
    if(cachedW!==width||cachedH!==height){
      cachedW=width;cachedH=height;
      gradients=palette.map(color=>{
        const g=ctx.createLinearGradient(0,0,width,0);
        g.addColorStop(0,color+'00');g.addColorStop(.12,color);
        g.addColorStop(.5,'#ffa2b7');g.addColorStop(.88,color);g.addColorStop(1,color+'00');return g;
      });
    }
    ctx.lineCap='round';ctx.lineJoin='round';
    for(let i=0;i<5;i++){
      ctx.beginPath();
      for(let j=0;j<=100;j++){
        const x=j/100,y=wave(x,i,phase)*height;
        if(j===0)ctx.moveTo(0,y);else ctx.lineTo(x*width,y);
      }
      ctx.strokeStyle=gradients[i];
      // Layered translucent strokes create a glow without live blur or filters.
      for(const [stroke,alpha] of [[15,.045],[7,.10],[3,.26],[1.45,.92]]){
        ctx.lineWidth=stroke*scale;ctx.globalAlpha=alpha;ctx.stroke();
      }
    }
    ctx.globalAlpha=1;
  },dispose(){ctx.clearRect(0,0,canvas.width,canvas.height);}};
}

export default function WebThreads(){
  const hostRef=useRef<HTMLDivElement>(null), canvasRef=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const host=hostRef.current,canvas=canvasRef.current;
    if(!host||!canvas||!('IntersectionObserver' in window)||!('ResizeObserver' in window))return;
    const hero=document.getElementById('hero');
    const desktop=matchMedia('(min-width: 901px) and (hover: hover) and (pointer: fine)');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    if(new URLSearchParams(location.search).get('record')==='1')return;
    let renderer:ReturnType<typeof makeRenderer>=null;
    let failed=false, visible=false, heroVisible=true, frame=0, last=0, phase=1.6;
    const stop=()=>{if(frame)cancelAnimationFrame(frame);frame=0;last=0;};
    const resize=()=>{
      const w=host.clientWidth,h=host.clientHeight;
      // A hard pixel budget prevents a full-resolution 4K canvas.
      const scale=Math.min(.7,Math.sqrt(360000/Math.max(1,w*h)));
      const width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale));
      if(canvas.width!==width)canvas.width=width;
      if(canvas.height!==height)canvas.height=height;
    };
    const canRun=()=>desktop.matches&&!reduced.matches&&visible&&!heroVisible&&!document.hidden&&!failed;
    const tick=(now:number)=>{
      frame=0;
      if(!canRun()||!renderer){stop();return;}
      // Render at most 24 FPS, not at display refresh rate. Phase freezes offscreen.
      if(!last||now-last>=1000/24){
        const dt=last?Math.min((now-last)/1000,.10):0;
        phase+=dt*.22;last=now;
        renderer.draw(phase,canvas.width,canvas.height);
      }
      frame=requestAnimationFrame(tick);
    };
    const sync=()=>{
      if(!canRun()){stop();host.dataset.threads='static';return;}
      if(!renderer){
        try{renderer=makeRenderer(canvas);}catch{renderer=null;}
        if(!renderer){failed=true;host.dataset.threads='static';return;}
      }
      resize();renderer.draw(phase,canvas.width,canvas.height);
      host.dataset.threads='animated';
      if(!frame)frame=requestAnimationFrame(tick);
    };
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){if(entry.target===hero)heroVisible=entry.isIntersecting;else visible=entry.isIntersecting;}
      sync();
    });
    observer.observe(host);if(hero)observer.observe(hero);else heroVisible=false;
    const sizes=new ResizeObserver(()=>{if(renderer&&canRun()){resize();renderer.draw(phase,canvas.width,canvas.height);}});
    sizes.observe(host);
    desktop.addEventListener('change',sync);reduced.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    return ()=>{stop();observer.disconnect();sizes.disconnect();desktop.removeEventListener('change',sync);reduced.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);renderer?.dispose();};
  },[]);
  return <div className="reo-threads-shell" aria-hidden="true"><div className="reo-threads-viewport" ref={hostRef} data-threads="static">
    <svg className="reo-threads-fallback" viewBox="0 0 1000 600" preserveAspectRatio="none" focusable="false">
      <defs><linearGradient id="reo-thread-fade"><stop stopColor="#ff365d" stopOpacity="0"/><stop offset=".13" stopColor="#ad1c42"/><stop offset=".5" stopColor="#ff7796"/><stop offset=".87" stopColor="#ad1c42"/><stop offset="1" stopColor="#ff365d" stopOpacity="0"/></linearGradient></defs>
      {fallbackPaths.map((d,i)=><g key={i} fill="none" stroke="url(#reo-thread-fade)"><path d={d} strokeWidth="9" opacity=".09" vectorEffect="non-scaling-stroke"/><path d={d} strokeWidth="3" opacity=".22" vectorEffect="non-scaling-stroke"/><path d={d} strokeWidth="1.1" opacity=".85" vectorEffect="non-scaling-stroke"/></g>)}
    </svg><canvas ref={canvasRef} width={1} height={1} className="reo-threads-canvas"/>
  </div></div>;
}
