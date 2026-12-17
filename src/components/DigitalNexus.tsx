import React, {useEffect, useRef, useState} from 'react';
import './DigitalNexus.css';
import ArrowIcon from './ArrowIcon';

type NexusProject = {id:string; name:string; description:string; tags:string[]; live:string};
type Vec = [number,number,number];
type Node = {id:string; label:string; sub:string; position:Vec; kind:'project'|'skill'; links:string[]; detail?:string};
const nodes: Node[] = [
  {id:'cube',label:'CubeHero',sub:'Interactive training',position:[-205,-126,18],kind:'project',links:[]},
  {id:'aegis',label:'AEGIS AI',sub:'Cybersecurity',position:[205,-126,-24],kind:'project',links:[]},
  {id:'react',label:'React',sub:'Frontend / UI',position:[-202,0,-28],kind:'skill',links:['haven'],detail:'Building responsive interfaces and interactive experiences. Featured connection: Haven Home.'},
  {id:'python',label:'Python',sub:'Data / ML',position:[202,0,28],kind:'skill',links:['dengue'],detail:'Data analysis, model evaluation and forecasting. Featured connection: Dengue Intel.'},
  {id:'haven',label:'Haven Home',sub:'Full-stack system',position:[-205,126,24],kind:'project',links:['react']},
  {id:'dengue',label:'Dengue Intel',sub:'AI & research',position:[205,126,-20],kind:'project',links:['python']},
];
const center:Vec=[0,0,0];
const byId = Object.fromEntries(nodes.map(n=>[n.id,n]));
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const curve=(a:Vec,b:Vec,t:number,bend=1):Vec=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)+Math.sin(t*Math.PI)*18*bend,lerp(a[2],b[2],t)+Math.sin(t*Math.PI)*70*bend];
const TAU=Math.PI*2;

export default function DigitalNexus({projects,onOpen}:{projects:NexusProject[];onOpen:(id:string,event:React.MouseEvent<HTMLButtonElement>)=>void}) {
  const [selected,setSelected]=useState('hub');
  const [hovered,setHovered]=useState<string|null>(null);
  const [paused,setPaused]=useState(false);
  const [reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const stage=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null), energy=useRef<HTMLCanvasElement>(null), world=useRef<HTMLDivElement>(null);
  const buttons=useRef<Record<string,HTMLButtonElement|null>>({});
  const state=useRef({selected,hovered,paused,reduced});
  const repaint=useRef<()=>void>(()=>{});
  useEffect(()=>{state.current={selected,hovered,paused,reduced};repaint.current();},[selected,hovered,paused,reduced]);
  useEffect(()=>{const mq=matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setReduced(mq.matches);mq.addEventListener('change',change);return()=>mq.removeEventListener('change',change);},[]);
  useEffect(()=>{
    const el=stage.current,cv=canvas.current,bg=energy.current,scene=world.current;if(!el||!cv||!bg||!scene)return;
    const fg=cv.getContext('2d'),back=bg.getContext('2d');if(!fg||!back)return;let ctx=fg; // CSS/SVG fallback remains interactive.
    let w=0,h=0,dpr=1,frame=0,visible=false,last=0,lastPaint=0,clock=0,poseClock=0;
    // Separate compositor motion from the more expensive Canvas artwork.
    let rx=0,ry=0,mx=0,my=0,px=0,py=0,engaged=false,needsDraw=true;
    const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
    const updateTransform=()=>{
      scene.style.transform=`translate3d(${mx.toFixed(3)}px,${my.toFixed(3)}px,0) rotateX(${(rx*180/Math.PI).toFixed(3)}deg) rotateY(${(ry*180/Math.PI).toFixed(3)}deg)`;
    };
    const fine=matchMedia('(hover: hover) and (pointer: fine)');
    const mobile=matchMedia('(max-width: 1024px) and (pointer: coarse)');
    const limited=()=>mobile.matches&&((navigator.hardwareConcurrency||8)<=4||((navigator as Navigator & {deviceMemory?:number}).deviceMemory||8)<=4);
    let touching:number|null=null;
    const moving=()=>!state.current.paused&&!state.current.reduced;
    const project=(p:Vec)=>{
      const [x,y,z]=p;
      // The common CSS 3D scene supplies camera rotation; local projection supplies node depth.
      const k=850/(850-z);
      return {x:w/2+x*k*w/640*(w<480?.91:1),y:h/2+y*k*h/420,k,depth:z};
    };
    const path=(pts:Vec[],color:string,width:number)=>{
      ctx.beginPath();pts.forEach((p,i)=>{const q=project(p);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);});ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    };
    const point=(p:Vec,r:number,color:string)=>{const q=project(p);ctx.beginPath();ctx.arc(q.x,q.y,r*q.k,0,TAU);ctx.fillStyle=color;ctx.fill();};
    const render=()=>{
      if(!w||!h)return;
      const t=clock,active=state.current.hovered||state.current.selected;
      const small=w<480;
      const core=project(center);
      ctx=back;ctx.clearRect(0,0,w,h);
      // Wide, luminous silk-like energy stream curves behind the floating interface.
      ctx.globalCompositeOperation='lighter';
      const strands=mobile.matches?(limited()?14:22):small?22:54,steps=mobile.matches?(limited()?36:48):small?56:100;
      const ribbon=(u:number,f:number):Vec=>{
        const angle=(u-.5)*Math.PI;
        const pulse=Math.sin(u*Math.PI*2-t*.65);
        const x=200-480*Math.pow(Math.sin(u*Math.PI),1.65)+f*(52+22*Math.abs(Math.cos(angle)))*(0.36+0.64*Math.abs(Math.cos(u*Math.PI)))+12*pulse;
        const y=-255+510*u+f*42*Math.sin(angle)+10*Math.sin(u*7+t*.5);
        const z=-90+65*Math.cos(u*TAU)+f*50;
        return [x,y,z];
      };
      for(let i=0;i<strands;i++){
        const f=(i/(strands-1)-.5)*2,pts=Array.from({length:steps+1},(_,j)=>ribbon(j/steps,f));
        if(i%7===0){path(pts,'rgba(244,18,57,.08)',28);path(pts,'rgba(255,26,79,.13)',11);}
        const a=.20+.28*(1-Math.abs(f));
        path(pts,`rgba(255,${i%5===0?92:34},${i%5===0?117:75},${a})`,i%5===0?1.5:.75);
        if(i%5===0){const u=(t*.19+i*.037)%1;point(ribbon(u,f),1.4,'#ffb0bf');}
      }
      const coreGlow=project(ribbon(.5,0));
      const halo=ctx.createRadialGradient(coreGlow.x,coreGlow.y,0,coreGlow.x,coreGlow.y,small?65:155);
      halo.addColorStop(0,'rgba(255,52,89,.57)');halo.addColorStop(.25,'rgba(228,25,70,.29)');halo.addColorStop(1,'rgba(150,12,55,0)');
      ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
      ctx.globalCompositeOperation='source-over';
      ctx=fg;ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
      const pose=(n:Node):Vec=>{const p=n.position;const i=nodes.indexOf(n);return [p[0],p[1]+(state.current.reduced?0:Math.sin(poseClock*.85+i*1.2)*4),p[2]];};
      // A bright moving packet of energy travels along each true spatial connection.
      for(const n of nodes){
        const lit=active==='hub'||active===n.id||byId[active]?.links.includes(n.id);
        const bend=n.position[0]<0?-1:1;
        const pts=Array.from({length:33},(_,i)=>curve(center,pose(n),i/32,bend));
        path(pts,lit?'rgba(255,81,120,.12)':'rgba(127,58,76,.045)',lit?5:2);
        path(pts,lit?'rgba(255,142,163,.74)':'rgba(144,81,98,.24)',lit?1.05:.7);
        for(let i=0;i<(small?1:3);i++){
          const u=(t*(.22+i*.025)+i*.36+nodes.indexOf(n)*.115)%1;
          point(curve(center,pose(n),u,bend),lit?1.85:1,lit?'#ffb6c6':'#733747');
        }
      }
      for(const [a,b] of [['react','haven'],['python','dengue']]){
        const lit=active===a||active===b;
        const pts=Array.from({length:25},(_,i)=>curve(pose(byId[a]),pose(byId[b]),i/24,-.7));
        path(pts,lit?'rgba(230,180,150,.85)':'rgba(174,120,113,.24)',lit?1.5:.75);
        if(lit)point(curve(pose(byId[a]),pose(byId[b]),(t*.3)%1,-.7),2,'#f5d3bd');
      }
      // Rings surround the central node in three distinct planes.
      for(let ring=0;ring<3;ring++){
        const angle=ring*Math.PI/3+.35, radius=65+ring*10;
        const orbit=(u:number):Vec=>[radius*Math.cos(u),radius*Math.sin(u)*Math.cos(angle),radius*Math.sin(u)*Math.sin(angle)];
        path(Array.from({length:73},(_,i)=>orbit(i/72*TAU)),`rgba(246,105,139,${.35-ring*.065})`,.85);
        point(orbit(t*(.7+ring*.12)+ring*2),2.1,'#ffc5d0');
      }
      // Small deterministic background stars; no per-frame random flickering.
      for(let i=0;i<(small?22:50);i++){
        const p:Vec=[Math.sin(i*132.14)*320,Math.cos(i*78.3)*200,Math.sin(i*19.4)*110-80];
        point(p,.65+(i%5===0?.5:0),`rgba(255,130,156,${.13+.18*(.5+.5*Math.sin(t*.8+i))})`);
      }
      ctx.globalCompositeOperation='source-over';
      // Keep native, keyboard-accessible glass controls anchored to projected coordinates.
      for(const n of [...nodes,{id:'hub',position:center}]){
        const q=n.id==='hub'?core:project(pose(n as Node)),button=buttons.current[n.id];if(!button)continue;
        button.style.left=`${q.x}px`;button.style.top=`${q.y}px`;
        button.style.transform=`translate3d(-50%, -50%, ${n.id==='hub'?86:80+q.depth*.65}px) scale(${Math.max(.92,Math.min(1.06,q.k))})`;
        button.style.zIndex=String(20+Math.round(q.depth+180));
      }
      needsDraw=false;
    };
    const tick=(now:number)=>{
      frame=0;if(!visible||document.hidden)return;
      if(moving()){
        const dt=last?clamp((now-last)/1000,0,.05):1/60;last=now;clock+=dt;
        // Tilt must continue even when the pointer is over a project button.
        // Exponential damping is independent of refresh rate; no CSS transition lag.
        const tight=w<480,touchActive=touching!==null&&mobile.matches,active=engaged&&(fine.matches||touchActive);
        const yaw=active?-px*(touchActive?.065:tight?.12:.29):Math.sin(clock*.26)*.035-(tight?.045:.14);
        const pitch=active?py*(touchActive?.05:tight?.09:.22):Math.sin(clock*.34)*.025-.035;
        const follow=1-Math.exp(-dt/(active?.065:.20));
        rx=lerp(rx,pitch,follow);ry=lerp(ry,yaw,follow);
        mx=lerp(mx,active?px*(touchActive?2:tight?3:10):0,follow);
        my=lerp(my,active?py*(touchActive?1.5:tight?2:8):0,follow);
        updateTransform();
        // Canvas is intentionally capped separately; the whole scene still follows at display refresh rate.
        // Keep local node bobbing still while hovering for easier clicking, without freezing tilt.
        if(!state.current.hovered)poseClock+=dt;
        if(needsDraw||now-lastPaint>=(mobile.matches?1000/(limited()?18:24):tight?1000/24:1000/30)-2){lastPaint=now;render();}
        frame=requestAnimationFrame(tick);
      }else if(needsDraw){
        engaged=false;px=py=0;
        if(state.current.reduced){rx=ry=mx=my=0;engaged=false;px=py=0;updateTransform();}render();
      }
    };
    const schedule=()=>{needsDraw=true;if(visible&&!document.hidden&&!frame){last=lastPaint=0;frame=requestAnimationFrame(tick);}};
    repaint.current=schedule;
    const resize=()=>{w=el.clientWidth;h=el.clientHeight;if(!w||!h)return;dpr=Math.min(devicePixelRatio||1,mobile.matches?(limited()?1:1.15):w<480?1.25:1.5);for(const [c,g] of [[cv,fg],[bg,back]] as const){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);g.setTransform(dpr,0,0,dpr,0,0);}render();schedule();};
    const pointer=(e:PointerEvent)=>{
      if(!moving()||!((fine.matches&&e.pointerType==='mouse')||(mobile.matches&&e.pointerType==='touch'&&touching===e.pointerId)))return;
      // Measure the stationary stage, never the transformed panel or hovered child.
      const r=el.getBoundingClientRect();if(!r.width||!r.height)return;
      px=clamp((e.clientX-r.left)/r.width*2-1,-1,1);
      py=clamp((e.clientY-r.top)/r.height*2-1,-1,1);engaged=true;
    };
    const leave=()=>{engaged=false;px=py=0;touching=null;};
    const down=(e:PointerEvent)=>{if(mobile.matches&&e.pointerType==='touch'&&e.isPrimary&&moving()){touching=e.pointerId;pointer(e);}};
    const up=(e:PointerEvent)=>{if(touching===e.pointerId)leave();};
    const stop=()=>{if(frame)cancelAnimationFrame(frame);frame=0;last=lastPaint=0;leave();};
    const visibility=()=>{if(document.hidden)stop();else schedule();};
    const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)schedule();else stop();},{threshold:0}):null;
    if(observer)observer.observe(el);else visible=true;
    const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;ro?.observe(el);
    window.addEventListener('resize',resize);document.addEventListener('visibilitychange',visibility);el.addEventListener('pointerdown',down,{passive:true});window.addEventListener('pointerup',up,{passive:true});window.addEventListener('pointercancel',up,{passive:true});el.addEventListener('pointerenter',pointer,{passive:true});el.addEventListener('pointermove',pointer,{passive:true});el.addEventListener('pointerleave',leave);el.addEventListener('pointercancel',leave);window.addEventListener('blur',leave);
    resize();schedule();el.dataset.rendered='true';
    return()=>{stop();observer?.disconnect();ro?.disconnect();window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visibility);el.removeEventListener('pointerdown',down);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);el.removeEventListener('pointerenter',pointer);el.removeEventListener('pointermove',pointer);el.removeEventListener('pointerleave',leave);el.removeEventListener('pointercancel',leave);window.removeEventListener('blur',leave);repaint.current=()=>{};};
  },[]);
  const node=byId[selected],project=projects.find(p=>p.id===selected);
  const related=selected==='hub'?[]:node?.links||[];
  const title=project?.name||node?.label||'The developer ecosystem';
  return <aside className="reo-plate digital-nexus" aria-labelledby="nexus-title">
    <div className="nexus-shell">
      <div className="nexus-top"><span><i/> REO / DIGITAL NEXUS</span><span>INTERACTIVE SYSTEM MAP <b>✦</b></span></div>
      <div className="nexus-main">
        <div className="nexus-copy">
          <span className="nexus-eyebrow">A CONNECTED PORTFOLIO <i/></span>
          <h2 id="nexus-title">Everything<br/><em>connects.</em></h2>
          <p>Ideas become systems. Technologies become experiences. Explore the connections behind my work.</p>
          <div className="nexus-stats"><a href="#work"><strong>{String(projects.length).padStart(2,'0')}</strong><span>Projects <ArrowIcon /></span></a><a href="#skills"><strong>06</strong><span>Skill domains <ArrowIcon /></span></a><a href="#journey"><strong>03</strong><span>Chapters <ArrowIcon /></span></a></div>
          <div className="nexus-hint"><span aria-hidden="true">◎</span> Select a node to trace its connections.</div>
        </div>
        <div className="nexus-visual">
          <div className="nexus-stage" ref={stage} role="group" aria-label="Interactive 3D project and technology map">
            <canvas className="nexus-energy" ref={energy} aria-hidden="true"/>
            <div className="nexus-world" ref={world}>
            <div className="nexus-floating-panel" aria-hidden="true"><div className="nexus-panel-header"><span><i/> NEXUS / SYSTEM MAP</span><span>● ONLINE</span></div><div className="nexus-panel-grid"/><div className="nexus-panel-footer"><span>01 / CONNECTED SYSTEMS</span><span>X / Y / Z <ArrowIcon /></span></div></div>
            <svg className="nexus-fallback" viewBox="0 0 640 420" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#a74662" opacity=".5">{nodes.map(n=><path key={n.id} d={`M320 210 Q320 ${210+n.position[1]} ${320+n.position[0]} ${210+n.position[1]}`}/>)}<ellipse cx="320" cy="210" rx="78" ry="55"/><path d="M0 330 Q170 365 290 200 T640 80" stroke="#ce365f" strokeWidth="3"/></g></svg>
            <canvas className="nexus-wires" ref={canvas} aria-hidden="true"/>

            <button type="button" className="nexus-node nexus-hub" ref={el=>{buttons.current.hub=el;}} aria-pressed={selected==='hub'} onClick={()=>setSelected('hub')} onPointerEnter={e=>{if(e.pointerType==='mouse')setHovered('hub');}} onPointerLeave={e=>{if(e.pointerType==='mouse')setHovered(null);}} style={{left:'50%',top:'50%'}}><span className="nexus-hub-mark">R<span>✦</span></span><small>DEVELOPER</small></button>
            {nodes.map(n=><button type="button" key={n.id} ref={el=>{buttons.current[n.id]=el;}} className={`nexus-node nexus-${n.kind}${related.includes(n.id)?' nexus-related':''}`} style={{left:`${50+n.position[0]/640*100}%`,top:`${50+n.position[1]/420*100}%`}} aria-pressed={selected===n.id} onClick={()=>setSelected(n.id)} onPointerEnter={e=>{if(e.pointerType==='mouse')setHovered(n.id);}} onPointerLeave={e=>{if(e.pointerType==='mouse')setHovered(null);}}><span className="nexus-node-kind"><i/>{n.kind==='skill'?'TECHNOLOGY':'PROJECT'}</span><strong>{n.label}</strong><small>{n.sub}</small></button>)}
            </div>
          </div>
          <div className="nexus-inspector" aria-live="polite"><div><span className="nexus-inspector-label">{selected==='hub'?'SELECT A CONNECTION':node?.kind==='skill'?'TECHNOLOGY / CONNECTIONS':'PROJECT / ARCHIVE'}</span><strong>{title}</strong><p>{project?.description||node?.detail||'Four featured projects and two technologies, connected to a shared creative practice.'}</p></div>{project?<button type="button" className="nexus-action" onClick={e=>onOpen(project.id,e)}>Overview <span aria-hidden="true"><ArrowIcon /></span></button>:<a className="nexus-action" href={node?.kind==='skill'?'#skills':'#work'}>{node?.kind==='skill'?'Explore skills':'Explore work'} <span aria-hidden="true"><ArrowIcon /></span></a>}</div>
        </div>
      </div>
      <div className="nexus-bottom"><span><i/> {reduced?'REDUCED MOTION':paused?'MOTION PAUSED':'SPATIAL NETWORK / ACTIVE'}</span><button type="button" disabled={reduced} onClick={()=>setPaused(v=>!v)} aria-pressed={paused}>{reduced?'Motion reduced':<><svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{display:'inline-block',verticalAlign:'-0.125em'}}>{paused?<path d="M8 5l12 7-12 7Z"/>:<path d="M9 5v14 M15 5v14"/>}</svg>{paused?' Resume motion':' Pause motion'}</>}</button></div>
    </div>
  </aside>;
}
