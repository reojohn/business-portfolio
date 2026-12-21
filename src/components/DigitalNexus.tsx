import React, {useEffect, useRef, useState} from 'react';
import './DigitalNexus.css';
import ArrowIcon from './ArrowIcon';
import {useTouchPerformance} from './useTouchPerformance';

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
// Lightweight SVG artwork: fixed coordinates are shared by the connectors
// and the HTML buttons. Only the small travelling packets animate; the
// browser handles their motion natively without a JS frame loop or Canvas.
const flatPoint=(p:Vec)=>[320+p[0],210+p[1]] as const;
type LiteWireProps = {active:string; paused:boolean; reduced:boolean};
function LiteNexusWires({active,paused,reduced}:LiteWireProps) {
  const wires=useRef<SVGSVGElement>(null);
  useEffect(()=>{
    const svg=wires.current;
    if(!svg)return;
    let visible=typeof IntersectionObserver==='undefined';
    const sync=()=>{
      if(paused||reduced||document.hidden||!visible)svg.pauseAnimations?.();
      else svg.unpauseAnimations?.();
    };
    const observer=typeof IntersectionObserver!=='undefined'
      ?new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{threshold:0})
      :null;
    observer?.observe(svg);
    document.addEventListener('visibilitychange',sync);
    sync();
    return()=>{
      observer?.disconnect();
      document.removeEventListener('visibilitychange',sync);
      svg.pauseAnimations?.();
    };
  },[paused,reduced]);

  return <svg ref={wires} className="nexus-lite-wires" viewBox="0 0 640 420" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {nodes.map((n,index)=>{
        const [x,y]=flatPoint(n.position), lit=active==='hub'||active===n.id||byId[active]?.links.includes(n.id);
        const bend=n.position[0]<0?-1:1;
        const cx=320+(x-320)*.44,cy=210+(y-210)*.55+22*bend;
        const d=`M320 210 Q${cx} ${cy} ${x} ${y}`;
        // Two staggered packets keep each connection visibly alive while
        // the ends pass beneath the existing node buttons. Their fallback
        // positions lie on the quadratic curves even without SMIL support.
        const duration=3.8+(index%3)*.28;
        return <g key={n.id} opacity={lit?1:.34}>
          <path d={d} stroke="#d84d74" strokeWidth="3.5" opacity=".18" vectorEffect="non-scaling-stroke"/>
          <path d={d} stroke={lit?'#e995ad':'#96566b'} strokeWidth="1.15" vectorEffect="non-scaling-stroke"/>
          {(reduced?[0]:[0,1]).map(packet=>{
            const t=reduced?.55:.32+packet*.34,u=1-t;
            const px=u*u*320+2*u*t*cx+t*t*x,py=u*u*210+2*u*t*cy+t*t*y;
            // animateMotion offsets the circle's ordinary coordinates;
            // translating the exact wire path keeps it on the curve.
            const motionPath=`M${320-px} ${210-py} Q${cx-px} ${cy-py} ${x-px} ${y-py}`;
            const phase=(index*.137+packet*.5)%1;
            return <circle key={packet} className="nexus-lite-packet" cx={px} cy={py}
              r={packet===0?2.65:2.1} fill={lit?'#ffd1df':'#a65e76'} stroke="none">
              {!reduced&&<animateMotion path={motionPath} dur={`${duration}s`}
                begin={`-${(phase*duration).toFixed(3)}s`} repeatCount="indefinite" calcMode="paced"/>}
            </circle>;
          })}
        </g>;
      })}
      {([['react','haven'],['python','dengue']] as const).map(([a,b])=>{
        const [x1,y1]=flatPoint(byId[a].position),[x2,y2]=flatPoint(byId[b].position);
        const lit=active===a||active===b;
        return <path key={a} d={`M${x1} ${y1} Q${(x1+x2)/2+(x1<320?24:-24)} ${(y1+y2)/2} ${x2} ${y2}`} stroke={lit?'#ecd1b9':'#805260'} strokeWidth={lit?1.4:.8} opacity={lit?.85:.38} vectorEffect="non-scaling-stroke"/>;
      })}
      <ellipse cx="320" cy="210" rx="75" ry="63" stroke="#af5776" strokeWidth=".7" opacity=".48" vectorEffect="non-scaling-stroke"/>
      <ellipse cx="320" cy="210" rx="92" ry="30" stroke="#df7896" strokeWidth=".7" opacity=".45" vectorEffect="non-scaling-stroke"/>
      <ellipse cx="320" cy="210" rx="57" ry="81" stroke="#bd5f7e" strokeWidth=".65" opacity=".38" vectorEffect="non-scaling-stroke"/>
    </g>
  </svg>;
}

function LiteNexusEnergy() {
  const trail='M524 -25 C405 68 104 112 145 218 S455 336 532 450';
  return <svg className="nexus-lite-energy" viewBox="0 0 640 420" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <g fill="none" strokeLinecap="round">
      <path d={trail} stroke="#8f173c" strokeWidth="38" opacity=".12"/>
      <path d={trail} stroke="#c82755" strokeWidth="16" opacity=".11"/>
      {[-12,-6,0,6,12].map((offset,i)=><path key={offset} d={trail} transform={`translate(${offset} 0)`} stroke={i===2?'#f04d78':'#b42b50'} strokeWidth={i===2?'1.4':'.75'} opacity={i===2?.62:.32}/>)}
    </g>
  </svg>;
}


export default function DigitalNexus({projects,onOpen}:{projects:NexusProject[];onOpen:(id:string,event:React.MouseEvent<HTMLButtonElement>)=>void}) {
  const [selected,setSelected]=useState('hub');
  const [hovered,setHovered]=useState<string|null>(null);
  const [paused,setPaused]=useState(false);
  const lite=useTouchPerformance();
  const [reduced,setReduced]=useState(()=>typeof window!=='undefined'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const stage=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null), energy=useRef<HTMLCanvasElement>(null), world=useRef<HTMLDivElement>(null);
  const buttons=useRef<Record<string,HTMLButtonElement|null>>({});
  const state=useRef({selected,hovered,paused,reduced});
  const repaint=useRef<()=>void>(()=>{});
  useEffect(()=>{state.current={selected,hovered,paused,reduced};repaint.current();},[selected,hovered,paused,reduced]);
  useEffect(()=>{const mq=matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setReduced(mq.matches);mq.addEventListener('change',change);return()=>mq.removeEventListener('change',change);},[]);
  // Touch mode moves the whole panel during an actual horizontal drag.
  // Packet motion is delegated to SVG; no continuous JS loop or Canvas.
  useEffect(()=>{
    if(!lite)return;
    const el=stage.current,scene=world.current;if(!el||!scene)return;
    let gesture:{id:number,x:number,y:number,rect:DOMRect}|null=null;
    let frame=0,px=0,py=0,dragging=false,suppressUntil=0;
    const reset=(immediate=false)=>{
      if(frame)cancelAnimationFrame(frame);frame=0;gesture=null;dragging=false;
      scene.dataset.dragging='false';
      if(immediate)scene.style.transition='none';
      scene.style.removeProperty('transform');
      if(immediate)scene.style.removeProperty('transition');
    };
    const draw=()=>{
      frame=0;
      scene.style.transform=`perspective(1150px) rotateX(${(py*4).toFixed(2)}deg) rotateY(${(-px*6).toFixed(2)}deg)`;
    };
    const down=(e:PointerEvent)=>{
      if(e.button!==0||!e.isPrimary||state.current.paused||state.current.reduced)return;
      suppressUntil=0;reset(true);
      gesture={id:e.pointerId,x:e.clientX,y:e.clientY,rect:el.getBoundingClientRect()};
    };
    const move=(e:PointerEvent)=>{
      const g=gesture;if(!g||g.id!==e.pointerId||state.current.paused||state.current.reduced)return;
      const dx=e.clientX-g.x,dy=e.clientY-g.y;
      if(!dragging){
        if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){reset();return;}
        if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)*1.2)return;
        dragging=true;scene.dataset.dragging='true';
      }
      if(!g.rect.width||!g.rect.height)return;
      px=Math.max(-1,Math.min(1,(e.clientX-g.rect.left)/g.rect.width*2-1));
      py=Math.max(-1,Math.min(1,(e.clientY-g.rect.top)/g.rect.height*2-1));
      if(!frame)frame=requestAnimationFrame(draw);
    };
    const end=(e:PointerEvent)=>{if(gesture?.id===e.pointerId){
      if(dragging)suppressUntil=performance.now()+250;
      reset();
    }};
    const click=(e:MouseEvent)=>{if(e.detail!==0&&performance.now()<suppressUntil){e.preventDefault();e.stopPropagation();}};
    const hide=()=>{if(document.hidden)reset(true);};
    const blur=()=>reset(true);
    // Reset any projected desktop styles if the input mode changes mid-session.
    for(const n of [...nodes,{id:'hub',position:center}]){
      const b=buttons.current[n.id];if(!b)continue;
      b.style.left=`${50+n.position[0]/640*100}%`;b.style.top=`${50+n.position[1]/420*100}%`;
      b.style.removeProperty('transform');b.style.removeProperty('z-index');
    }
    scene.style.removeProperty('will-change');reset(true);
    delete el.dataset.rendered;
    repaint.current=()=>{if(state.current.paused||state.current.reduced)reset();};
    const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)reset(true);}):null;
    observer?.observe(el);
    el.addEventListener('pointerdown',down,{passive:true});
    el.addEventListener('pointermove',move,{passive:true});
    el.addEventListener('click',click,true);
    window.addEventListener('pointerup',end,{passive:true});
    window.addEventListener('pointercancel',end,{passive:true});
    window.addEventListener('blur',blur);
    document.addEventListener('visibilitychange',hide);
    return()=>{reset(true);observer?.disconnect();el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',move);el.removeEventListener('click',click,true);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',hide);repaint.current=()=>{};};
  },[lite]);
  useEffect(()=>{
    if(lite)return;
    const el=stage.current,cv=canvas.current,bg=energy.current,scene=world.current;if(!el||!cv||!bg||!scene)return;
    const fg=cv.getContext('2d'),back=bg.getContext('2d');if(!fg||!back)return;let ctx=fg; // CSS/SVG fallback remains interactive.
    let w=0,h=0,dpr=1,frame=0,visible=false,last=0,lastEnergyPaint=0,lastWirePaint=0,clock=0,poseClock=0,bobRate=1;
    // Separate compositor motion from the more expensive Canvas artwork.
    let rx=0,ry=0,mx=0,my=0,px=0,py=0,engaged=false,needsDraw=true;
    let frameAverage=1000/60, slowSince=0, healthySince=0, constrained=false;
    let pointerRect:DOMRect|null=null;
    const invalidatePointerRect=()=>{pointerRect=null;};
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
    const stroke=(color:string,width:number)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();};
    const trace=(pts:Vec[])=>{
      ctx.beginPath();for(let i=0;i<pts.length;i++){const q=project(pts[i]);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);}
    };
    const path=(pts:Vec[],color:string,width:number)=>{trace(pts);stroke(color,width);};
    const point=(p:Vec,r:number,color:string)=>{const q=project(p);ctx.beginPath();ctx.arc(q.x,q.y,r*q.k,0,TAU);ctx.fillStyle=color;ctx.fill();};
    // Project anchors once on resize, never during the animation loop. Only
    // the small bobbing offset is animated, through compositor transforms.
    const anchors=[...nodes,{id:'hub',position:center}].map((n,i)=>({
      id:n.id,position:n.position,phase:i*1.2,
      yScale:0,z:0,scale:1,lastTransform:'',
    }));
    const positionNodes=()=>{
      for(const anchor of anchors){
        const q=project(anchor.position),button=buttons.current[anchor.id];
        anchor.yScale=q.k*h/420;
        anchor.z=anchor.id==='hub'?86:80+q.depth*.65;
        anchor.scale=Math.max(.92,Math.min(1.06,q.k));
        anchor.lastTransform='';
        if(!button)continue;
        button.style.left=`${q.x}px`;
        button.style.top=`${q.y}px`;
        button.style.zIndex=String(20+Math.round(q.depth+180));
      }
    };
    const bob=(phase:number)=>state.current.reduced?0:Math.sin(poseClock*.85+phase)*4;
    const pose=(n:Node):Vec=>[n.position[0],n.position[1]+bob(nodes.indexOf(n)*1.2),n.position[2]];
    const updateNodes=()=>{
      for(const anchor of anchors){
        const button=buttons.current[anchor.id];if(!button)continue;
        const dy=anchor.id==='hub'?0:bob(anchor.phase)*anchor.yScale;
        const transform=`translate3d(-50%, -50%, ${anchor.z}px) translateY(${dy.toFixed(3)}px) scale(${anchor.scale})`;
        if(transform!==anchor.lastTransform){
          button.style.transform=transform;anchor.lastTransform=transform;
        }
      }
    };
    // Same ribbon geometry and strand count; cache its invariant coordinates,
    // projection factors and colors. Calculate the moving wave once per sample,
    // not once per strand. Stroke the very same path for the two glow layers.
    let ribbonKey='',ribbonData:Float64Array=new Float64Array(0);
    let waveX:Float64Array=new Float64Array(0),waveY:Float64Array=new Float64Array(0);
    let ribbonColors:string[]=[];
    const prepareRibbon=(strands:number,steps:number)=>{
      const key=`${w}/${h}/${strands}/${steps}`;
      if(key===ribbonKey)return;
      ribbonKey=key;waveX=new Float64Array(steps+1);waveY=new Float64Array(steps+1);
      ribbonData=new Float64Array(strands*(steps+1)*4);
      ribbonColors=Array.from({length:strands},(_,i)=>{
        const f=(i/(strands-1)-.5)*2;
        return `rgba(255,${i%5===0?92:34},${i%5===0?117:75},${.20+.28*(1-Math.abs(f))})`;
      });
      for(let j=0;j<=steps;j++){
        const u=j/steps,angle=(u-.5)*Math.PI;
        const x=200-480*Math.pow(Math.sin(u*Math.PI),1.65),y=-255+510*u;
        const spreadX=(52+22*Math.abs(Math.cos(angle)))*(.36+.64*Math.abs(Math.cos(u*Math.PI))),spreadY=42*Math.sin(angle);
        const z=-90+65*Math.cos(u*TAU);
        for(let i=0;i<strands;i++){
          const f=(i/(strands-1)-.5)*2,k=850/(850-(z+f*50)),offset=(i*(steps+1)+j)*4;
          const sx=k*w/640*(w<480?.91:1),sy=k*h/420;
          ribbonData[offset]=w/2+(x+f*spreadX)*sx;
          ribbonData[offset+1]=h/2+(y+f*spreadY)*sy;
          ribbonData[offset+2]=sx;ribbonData[offset+3]=sy;
        }
      }
    };
    const renderEnergy=()=>{
      if(!w||!h)return;
      const t=clock,small=w<480;
      ctx=back;ctx.clearRect(0,0,w,h);
      ctx.globalCompositeOperation='lighter';
      const strands=mobile.matches?(limited()?14:22):small?22:54,steps=mobile.matches?(limited()?36:48):small?56:100;
      prepareRibbon(strands,steps);
      for(let j=0;j<=steps;j++){const u=j/steps;waveX[j]=12*Math.sin(u*TAU-t*.65);waveY[j]=10*Math.sin(u*7+t*.5);}
      const ribbon=(u:number,f:number):Vec=>{
        const angle=(u-.5)*Math.PI;
        const x=200-480*Math.pow(Math.sin(u*Math.PI),1.65)+f*(52+22*Math.abs(Math.cos(angle)))*(0.36+0.64*Math.abs(Math.cos(u*Math.PI)))+12*Math.sin(u*TAU-t*.65);
        const y=-255+510*u+f*42*Math.sin(angle)+10*Math.sin(u*7+t*.5);
        return [x,y,-90+65*Math.cos(u*TAU)+f*50];
      };
      for(let i=0;i<strands;i++){
        const f=(i/(strands-1)-.5)*2;
        ctx.beginPath();
        for(let j=0,offset=i*(steps+1)*4;j<=steps;j++,offset+=4){
          const x=ribbonData[offset]+waveX[j]*ribbonData[offset+2];
          const y=ribbonData[offset+1]+waveY[j]*ribbonData[offset+3];
          j?ctx.lineTo(x,y):ctx.moveTo(x,y);
        }
        if(i%7===0){stroke('rgba(244,18,57,.08)',28);stroke('rgba(255,26,79,.13)',11);}
        stroke(ribbonColors[i],i%5===0?1.5:.75);
        if(i%5===0){const u=(t*.19+i*.037)%1;point(ribbon(u,f),1.4,'#ffb0bf');}
      }
      const coreGlow=project(ribbon(.5,0));
      const halo=ctx.createRadialGradient(coreGlow.x,coreGlow.y,0,coreGlow.x,coreGlow.y,small?65:155);
      halo.addColorStop(0,'rgba(255,52,89,.57)');halo.addColorStop(.25,'rgba(228,25,70,.29)');halo.addColorStop(1,'rgba(150,12,55,0)');
      ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
      ctx.globalCompositeOperation='source-over';
    };
    const rings=Array.from({length:3},(_,ring)=>{
      const angle=ring*Math.PI/3+.35,radius=65+ring*10,cos=Math.cos(angle),sin=Math.sin(angle);
      const orbit=(u:number):Vec=>[radius*Math.cos(u),radius*Math.sin(u)*cos,radius*Math.sin(u)*sin];
      return {orbit,points:Array.from({length:73},(_,i)=>orbit(i/72*TAU))};
    });
    const stars=Array.from({length:50},(_,i):Vec=>[Math.sin(i*132.14)*320,Math.cos(i*78.3)*200,Math.sin(i*19.4)*110-80]);
    const renderWires=()=>{
      if(!w||!h)return;
      const t=clock,active=state.current.hovered||state.current.selected,small=w<480;
      ctx=fg;ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
      // A bright moving packet of energy travels along each true spatial connection.
      for(const [index,n] of nodes.entries()){
        const lit=active==='hub'||active===n.id||byId[active]?.links.includes(n.id);
        const bend=n.position[0]<0?-1:1, end=pose(n);
        const pts=Array.from({length:33},(_,i)=>curve(center,end,i/32,bend));
        trace(pts);stroke(lit?'rgba(255,81,120,.12)':'rgba(127,58,76,.045)',lit?5:2);
        stroke(lit?'rgba(255,142,163,.74)':'rgba(144,81,98,.24)',lit?1.05:.7);
        for(let i=0;i<(small?1:3);i++){
          const u=(t*(.22+i*.025)+i*.36+index*.115)%1;
          point(curve(center,end,u,bend),lit?1.85:1,lit?'#ffb6c6':'#733747');
        }
      }
      for(const [a,b] of [['react','haven'],['python','dengue']]){
        const lit=active===a||active===b;
        const start=pose(byId[a]),end=pose(byId[b]);
        const pts=Array.from({length:25},(_,i)=>curve(start,end,i/24,-.7));
        path(pts,lit?'rgba(230,180,150,.85)':'rgba(174,120,113,.24)',lit?1.5:.75);
        if(lit)point(curve(start,end,(t*.3)%1,-.7),2,'#f5d3bd');
      }
      // Rings surround the central node in three distinct planes.
      for(let ring=0;ring<3;ring++){
        const {orbit,points}=rings[ring];
        path(points,`rgba(246,105,139,${.35-ring*.065})`,.85);
        point(orbit(t*(.7+ring*.12)+ring*2),2.1,'#ffc5d0');
      }
      // Small deterministic background stars; no per-frame random flickering.
      for(let i=0;i<(small?22:50);i++){
        const p=stars[i];
        point(p,.65+(i%5===0?.5:0),`rgba(255,130,156,${.13+.18*(.5+.5*Math.sin(t*.8+i))})`);
      }
      ctx.globalCompositeOperation='source-over';
      if(el.dataset.rendered!=='true')el.dataset.rendered='true';
    };
    const tick=(now:number)=>{
      frame=0;if(!visible||document.hidden)return;
      if(moving()){
        if(scene.style.willChange!=='transform')scene.style.willChange='transform';
        if(scene.dataset.motion!=='active')scene.dataset.motion='active';
        const elapsed=last?now-last:1000/60;
        const dt=clamp(elapsed/1000,0,.05);last=now;clock+=dt;
        // Only lower canvas paint frequency if frames are consistently late.
        // The DOM tilt/bobbing still follows every available animation frame.
        frameAverage=lerp(frameAverage,Math.min(100,elapsed),.06);
        if(frameAverage>23){healthySince=0;if(!slowSince)slowSince=now;if(now-slowSince>1200)constrained=true;}
        else if(frameAverage<19){slowSince=0;if(!healthySince)healthySince=now;if(now-healthySince>6000)constrained=false;}
        else {slowSince=healthySince=0;}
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
        // Ease the bobbing to a rest when a node is hovered. Never jump
        // the phase or gate DOM transforms behind the Canvas repaint budget.
        bobRate=lerp(bobRate,state.current.hovered?0:1,1-Math.exp(-dt/.10));
        poseClock+=dt*bobRate;
        updateNodes();

        // Cheap paths/packets are sampled up to 60 Hz, keeping their
        // endpoints in sync with the smooth node transforms. The much more
        // expensive ribbon remains independently capped at 24 Hz.
        const wireInterval=1000/(constrained?30:tight?45:60);
        const energyInterval=1000/(constrained?15:tight?18:24);
        if(needsDraw||!lastWirePaint||now-lastWirePaint>=wireInterval-.75){
          lastWirePaint=needsDraw||!lastWirePaint?now:now-((now-lastWirePaint+.75)%wireInterval-.75);renderWires();
        }
        if(!lastEnergyPaint||now-lastEnergyPaint>=energyInterval-.75){
          lastEnergyPaint=!lastEnergyPaint?now:now-((now-lastEnergyPaint+.75)%energyInterval-.75);renderEnergy();
        }
        needsDraw=false;frame=requestAnimationFrame(tick);
      }else if(needsDraw){
        scene.style.removeProperty('will-change');delete scene.dataset.motion;
        engaged=false;px=py=0;
        if(state.current.reduced){rx=ry=mx=my=0;engaged=false;px=py=0;updateTransform();}
        updateNodes();renderEnergy();renderWires();needsDraw=false;
      }
    };
    const schedule=()=>{needsDraw=true;if(visible&&!document.hidden&&!frame){last=lastEnergyPaint=lastWirePaint=0;frame=requestAnimationFrame(tick);}};
    repaint.current=schedule;
    const resize=()=>{
      invalidatePointerRect();
      const nw=el.clientWidth,nh=el.clientHeight;if(!nw||!nh)return;
      const ndpr=Math.min(devicePixelRatio||1,mobile.matches?(limited()?1:1.15):nw<480?1.25:1.5);
      if(nw===w&&nh===h&&ndpr===dpr)return;
      w=nw;h=nh;dpr=ndpr;
      cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);fg.setTransform(dpr,0,0,dpr,0,0);
      const ribbonDpr=Math.min(1,dpr);
      bg.width=Math.round(w*ribbonDpr);bg.height=Math.round(h*ribbonDpr);back.setTransform(ribbonDpr,0,0,ribbonDpr,0,0);
      positionNodes();updateNodes();lastEnergyPaint=lastWirePaint=0;
      schedule();
    };
    const pointer=(e:PointerEvent)=>{
      if(!moving()||!((fine.matches&&e.pointerType==='mouse')||(mobile.matches&&e.pointerType==='touch'&&touching===e.pointerId)))return;
      // Measure the stationary stage, never the transformed panel or hovered child.
      const r=pointerRect||(pointerRect=el.getBoundingClientRect());if(!r.width||!r.height)return;
      px=clamp((e.clientX-r.left)/r.width*2-1,-1,1);
      py=clamp((e.clientY-r.top)/r.height*2-1,-1,1);engaged=true;
    };
    const leave=()=>{invalidatePointerRect();engaged=false;px=py=0;touching=null;};
    const down=(e:PointerEvent)=>{if(mobile.matches&&e.pointerType==='touch'&&e.isPrimary&&moving()){touching=e.pointerId;pointer(e);}};
    const up=(e:PointerEvent)=>{if(touching===e.pointerId)leave();};
    const stop=()=>{if(frame)cancelAnimationFrame(frame);frame=0;last=lastEnergyPaint=lastWirePaint=0;scene.style.removeProperty('will-change');delete scene.dataset.motion;leave();};
    const visibility=()=>{if(document.hidden)stop();else schedule();};
    const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)schedule();else stop();},{threshold:0}):null;
    if(observer)observer.observe(el);else visible=true;
    const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;ro?.observe(el);
    window.addEventListener('resize',resize);window.addEventListener('scroll',invalidatePointerRect,{passive:true});document.addEventListener('visibilitychange',visibility);el.addEventListener('pointerdown',down,{passive:true});window.addEventListener('pointerup',up,{passive:true});window.addEventListener('pointercancel',up,{passive:true});el.addEventListener('pointerenter',pointer,{passive:true});el.addEventListener('pointermove',pointer,{passive:true});el.addEventListener('pointerleave',leave);el.addEventListener('pointercancel',leave);window.addEventListener('blur',leave);
    resize();schedule();
    return()=>{stop();observer?.disconnect();ro?.disconnect();window.removeEventListener('resize',resize);window.removeEventListener('scroll',invalidatePointerRect);document.removeEventListener('visibilitychange',visibility);el.removeEventListener('pointerdown',down);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);el.removeEventListener('pointerenter',pointer);el.removeEventListener('pointermove',pointer);el.removeEventListener('pointerleave',leave);el.removeEventListener('pointercancel',leave);window.removeEventListener('blur',leave);scene.style.removeProperty('transform');delete el.dataset.rendered;repaint.current=()=>{};};
  },[lite]);
  const node=byId[selected],project=projects.find(p=>p.id===selected);
  const related=selected==='hub'?[]:node?.links||[];
  const title=project?.name||node?.label||'The developer ecosystem';
  return <aside className="reo-plate digital-nexus" data-performance={lite?'lite':'full'} aria-labelledby="nexus-title">
    <div className="nexus-shell">
      <div className="nexus-top"><span><i/> REO / DIGITAL NEXUS</span><span>INTERACTIVE SYSTEM MAP <b>✦</b></span></div>
      <div className="nexus-main">
        <div className="nexus-copy">
          <span className="nexus-eyebrow">A CONNECTED PORTFOLIO <i/></span>
          <h2 id="nexus-title">Everything<br/><em>connects.</em></h2>
          <p>Ideas become systems. Technologies become experiences. Explore the connections behind my work.</p>
          <div className="nexus-stats"><a href="#work"><strong>{String(projects.length).padStart(2,'0')}</strong><span>Projects <ArrowIcon /></span></a><a href="#skills"><strong>06</strong><span>Skill domains <ArrowIcon /></span></a><a href="#journey"><strong>03</strong><span>Chapters <ArrowIcon /></span></a></div>
          <div className="nexus-hint"><span aria-hidden="true">◎</span> {lite?'Select a node, or drag sideways to tilt.':'Select a node to trace its connections.'}</div>
        </div>
        <div className="nexus-visual">
          <div className="nexus-stage" ref={stage} role="group" aria-label="Interactive 3D project and technology map">
            {lite?<LiteNexusEnergy/>:<canvas className="nexus-energy" ref={energy} aria-hidden="true"/>}
            <div className="nexus-world" ref={world}>
            <div className="nexus-floating-panel" aria-hidden="true"><div className="nexus-panel-header"><span><i/> NEXUS / SYSTEM MAP</span><span>● ONLINE</span></div><div className="nexus-panel-grid"/><div className="nexus-panel-footer"><span>01 / CONNECTED SYSTEMS</span><span>X / Y / Z <ArrowIcon /></span></div></div>
            {lite?<LiteNexusWires active={hovered||selected} paused={paused} reduced={reduced}/>:<><svg className="nexus-fallback" viewBox="0 0 640 420" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#a74662" opacity=".5">{nodes.map(n=><path key={n.id} d={`M320 210 Q320 ${210+n.position[1]} ${320+n.position[0]} ${210+n.position[1]}`}/>)}<ellipse cx="320" cy="210" rx="78" ry="55"/><path d="M0 330 Q170 365 290 200 T640 80" stroke="#ce365f" strokeWidth="3"/></g></svg>
            <canvas className="nexus-wires" ref={canvas} aria-hidden="true"/></>}

            <button type="button" className="nexus-node nexus-hub" ref={el=>{buttons.current.hub=el;}} aria-label="Developer — show all connections" aria-pressed={selected==='hub'} onClick={()=>setSelected('hub')} onPointerEnter={e=>{if(e.pointerType==='mouse')setHovered('hub');}} onPointerLeave={e=>{if(e.pointerType==='mouse')setHovered(null);}} style={{left:'50%',top:'50%'}}><span className="nexus-hub-portrait" aria-hidden="true"><img src={`${import.meta.env.BASE_URL}assets/portrait.png`} alt="" width={1672} height={941} decoding="async" loading="lazy" draggable={false}/><small>DEVELOPER</small></span></button>
            {nodes.map(n=><button type="button" key={n.id} ref={el=>{buttons.current[n.id]=el;}} className={`nexus-node nexus-${n.kind}${related.includes(n.id)?' nexus-related':''}`} style={{left:`${50+n.position[0]/640*100}%`,top:`${50+n.position[1]/420*100}%`}} aria-pressed={selected===n.id} onClick={()=>setSelected(n.id)} onPointerEnter={e=>{if(e.pointerType==='mouse')setHovered(n.id);}} onPointerLeave={e=>{if(e.pointerType==='mouse')setHovered(null);}}><span className="nexus-node-kind"><i/>{n.kind==='skill'?'TECHNOLOGY':'PROJECT'}</span><strong>{n.label}</strong><small>{n.sub}</small></button>)}
            </div>
          </div>
          <div className="nexus-inspector" aria-live="polite"><div><span className="nexus-inspector-label">{selected==='hub'?'SELECT A CONNECTION':node?.kind==='skill'?'TECHNOLOGY / CONNECTIONS':'PROJECT / ARCHIVE'}</span><strong>{title}</strong><p>{project?.description||node?.detail||'Four featured projects and two technologies, connected to a shared creative practice.'}</p></div>{project?<button type="button" className="nexus-action" onClick={e=>onOpen(project.id,e)}>Overview <span aria-hidden="true"><ArrowIcon /></span></button>:<a className="nexus-action" href={node?.kind==='skill'?'#skills':'#work'}>{node?.kind==='skill'?'Explore skills':'Explore work'} <span aria-hidden="true"><ArrowIcon /></span></a>}</div>
        </div>
      </div>
      <div className="nexus-bottom"><span><i/> {reduced?'REDUCED MOTION':paused?'MOTION PAUSED':lite?'SPATIAL NETWORK / TOUCH':'SPATIAL NETWORK / ACTIVE'}</span><button type="button" disabled={reduced} onClick={()=>setPaused(v=>!v)} aria-pressed={paused}>{reduced?'Motion reduced':<><svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{display:'inline-block',verticalAlign:'-0.125em'}}>{paused?<path d="M8 5l12 7-12 7Z"/>:<path d="M9 5v14 M15 5v14"/>}</svg>{paused?' Resume motion':' Pause motion'}</>}</button></div>
    </div>
  </aside>;
}
