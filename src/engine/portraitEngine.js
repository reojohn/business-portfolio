// V2 particle engine: math, shaders, lighting and timing retained.
// React owns the surrounding UI; this module owns only its canvas and frame loop.
export function createPortraitEngine({root, host, assetBase, onUI, onSound = (/** @type {import('../components/heroAudio').HeroSound} */ name) => {}}) {
let disposed=false,enabled=false,visible=true,replayArmed=false;const abort=new AbortController();
const params=new URLSearchParams(location.search);
const recording=params.get('record')==='1', diagnostics=params.get('diagnostics')==='1';
const mobile=matchMedia('(max-width: 1024px) and (pointer: coarse)');
const mobileLimited=()=>mobile.matches&&((navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4);
root.dataset.performanceMode=recording?'recording':'normal';
// Keep all original vertices and wall-clock animation timing, but leave
// display-compositor headroom for native input. The completed photograph
// still uses the original display resolution.
let qualityScale=recording?.75:1, nextDraw=0, drawBudget=0, sampleStart=0, sampleFrames=0, sampleCost=0, lastSamplePaint=0, goodWindows=0, badWindows=0, measuredFPS=null;
const panel=diagnostics?root.querySelector('[data-performance-panel]'):null;
let rendererName='Loading', softwareGL=false;
function updateDiagnostics(idle=false){
  if(!panel)return;
  const fps=idle?'Idle':measuredFPS===null?'Measuring…':`${measuredFPS.toFixed(1)} FPS`;
  panel.textContent=`${recording?'Recording':'Normal'} | ${rendererName} | ${fps} | ${canvas.width} × ${canvas.height} | ${Math.round((!recording&&progress>=.999&&!busy?1:qualityScale)*100)}% scale`;
}
function resetSamples(){sampleStart=sampleFrames=sampleCost=lastSamplePaint=0;goodWindows=badWindows=0;measuredFPS=null;nextDraw=0;}
function trackPaint(now,cost){
  if(!sampleStart||now-lastSamplePaint>1000){sampleStart=now;sampleFrames=0;sampleCost=0;goodWindows=badWindows=0;}
  lastSamplePaint=now;sampleFrames++;sampleCost+=cost;
  const elapsed=now-sampleStart;
  if(elapsed<(recording?1000:700))return;
  measuredFPS=(sampleFrames-1)*1000/elapsed;
  if(recording){
    const avgCost=sampleCost/sampleFrames;
    let next=qualityScale;
    if(measuredFPS<26||avgCost>27){next=Math.max(.45,qualityScale-.10);goodWindows=0;}
    else if(measuredFPS>=29&&avgCost<15){if(++goodWindows>=3){next=Math.min(.75,qualityScale+.05);goodWindows=0;}}
    else goodWindows=0;
    if(Math.abs(next-qualityScale)>.001){qualityScale=next;resizeDirty=true;dirty=true;}
  }else if(drawBudget&&(progress<.999||busy)){
    const avgCost=sampleCost/sampleFrames;
    // Frame delivery detects GPU congestion even when WebGL submission is cheap.
    const slow=measuredFPS<drawBudget*.86||avgCost>1000/drawBudget*.52;
    const healthy=measuredFPS>=drawBudget*.95&&avgCost<1000/drawBudget*.32;
    let next=qualityScale;
    if(slow){goodWindows=0;if(++badWindows>=1){next=Math.max(.62,qualityScale-.10);badWindows=0;}}
    else if(healthy){badWindows=0;if(++goodWindows>=7){next=Math.min(1,qualityScale+.05);goodWindows=0;}}
    else goodWindows=badWindows=0;
    if(Math.abs(next-qualityScale)>.001){qualityScale=next;resizeDirty=true;dirty=true;}
  }
  updateDiagnostics();sampleStart=now;sampleFrames=1;sampleCost=cost;
}
let canvas=document.createElement('canvas');canvas.id='stage';canvas.setAttribute('aria-label','Three-dimensional interactive particle sculpture');host.appendChild(canvas);
const scan=root.querySelector('#scanline'),topColor=root.querySelector('#topColor'),middleColor=root.querySelector('#middleColor');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

let gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'high-performance'});
let data, image, portraitURL, target=0, progress=0, yaw=0, pitch=0, mx=0,my=0, touched=false, start=0,last=0, ready=false, busy=false, turnUntil=0, frame=0, transitionStart=0, transitionFrom=0, dirty=true;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const lerp=(a,b,t)=>a+(b-a)*t;
let lastPct=-1; function setPct(p){const n=Math.min(100,Math.floor(p));if(!disposed && n!==lastPct){lastPct=n;onUI({percent:n});}}
let downloaded=0;const downloadTotal=4335007;
async function getBytes(url){let res=await fetch(url,{signal:abort.signal});if(!res.ok)throw Error('Cannot load '+url);let reader=res.body.getReader(),chunks=[],loaded=0;while(true){let r=await reader.read();if(r.done)break;chunks.push(r.value);loaded+=r.value.length;downloaded+=r.value.length;setPct(100*downloaded/downloadTotal)}let all=new Uint8Array(loaded),off=0;for(let c of chunks){all.set(c,off);off+=c.length}return all.buffer}
async function getBinary(){return getBytes(assetBase+'dots.bin')}
function loadImage(url){return new Promise((resolve,reject)=>{let i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Cannot load portrait'));i.src=url})}
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const message=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(message);}return s}
function program(v,f){let p=gl.createProgram(),vs,fs;try{vs=shader(gl.VERTEX_SHADER,v);fs=shader(gl.FRAGMENT_SHADER,f);gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}catch(e){gl.deleteProgram(p);throw e;}finally{if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);}}
const pointV=`precision highp float;
attribute vec3 aPos,aNorm;attribute float aSeed,aBright;
uniform vec2 uSize,uMouse;uniform float uScale,uAspect,uYaw,uPitch,uTime,uAssemble,uReveal,uDpr,uSweep;
uniform sampler2D uPhoto;
varying vec4 vColor;
float hash(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
vec3 ry(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
void main(){
// Full head rotation above the chin; a smooth neck blend to an anchored torso.
float head=smoothstep(-.19,-.075,aPos.y);
float body=mix(.05,.20,smoothstep(-.45,-.20,aPos.y));
float weight=mix(body,1.,head);
float angle=uYaw*weight;float tilt=uPitch*weight;
vec3 pivot=vec3(0,-.115,-.04);vec3 p=rx(ry(aPos-pivot,angle),tilt)+pivot;vec3 n=normalize(rx(ry(aNorm,angle),tilt));
float row=.5-aPos.y;float cut=smoothstep(row-.06,row+.045,uReveal*1.12-.05);
p=mix(p,vec3(aPos.xy,.025),cut);float a=1.;if(uAssemble<1.){float ringAngle=aSeed*6.2831853;float ringR=.058+hash(aSeed+.13)*.022;vec3 ring=vec3(cos(ringAngle)*ringR,sin(ringAngle)*ringR,0.);a=smoothstep(aSeed*.34,aSeed*.34+.66,uAssemble);p=mix(ring,p,a);p.z=mix(0.,p.z,a);}
float facing=smoothstep(-.04,.40,n.z);float rim=pow(1.-abs(n.z),2.);float key=max(0.,dot(n,normalize(vec3(-.45,.65,1.))));float light=exp(-length(p.xy-uMouse)*4.)*(.45+.55*max(0.,n.z));
float wave=0.;if(uSweep<1.1){float d=(row-uSweep)*15.;wave=exp(-d*d);}float lum=(.16+1.95*aBright)*(.48+.74*key+.50*rim)+.36*light+.75*wave;
// Far-facing points are muted to preserve the sculptural surface silhouette.
float alpha=(.012+.988*facing)*(.67+.33*hash(aSeed+1.));alpha=mix(alpha,.75,1.-a);
vec3 red=vec3(1.0,.12,.155)*lum+vec3(.10,.07,.025)*max(0.,lum-.85);if(cut>0.){vec2 uv=vec2(aPos.x/1.776+.5,aPos.y+.5);vec3 photo=texture2D(uPhoto,uv).rgb;red=mix(red,photo*1.2,cut);}alpha*=1.-smoothstep(.12,1.,cut);alpha*=1.-smoothstep(.91,1.,row)*.78;
float scale=uScale;vec2 clip=vec2(p.x*2.*scale/uAspect,p.y*2.*scale+(uAspect<.9?-.05:-1.+scale));gl_Position=vec4(clip,-p.z*.35,1.);gl_PointSize=max(1.,(1.75+1.55*hash(aSeed+.67)+.55*rim+.65*wave)*uDpr*clamp(uSize.y*uScale/720./uDpr,.48,1.45));vColor=vec4(red,alpha);
}`;
const pointF=`precision mediump float;varying vec4 vColor;void main(){float r=length(gl_PointCoord-.5)*2.;float s=exp(-r*r*2.0)*(1.-smoothstep(.58,1.,r));gl_FragColor=vec4(vColor.rgb,vColor.a*s);}`;
const photoV=`precision highp float;attribute vec2 aQuad;uniform float uAspect,uScale;varying vec2 vUV;void main(){vUV=aQuad*.5+.5;gl_Position=vec4(aQuad.x*1.776*uScale/uAspect,aQuad.y*uScale+(uAspect<.9?-.05:-1.+uScale),0.,1.);}`;
const photoF=`precision highp float;uniform sampler2D uPhoto;uniform float uReveal,uDpr;varying vec2 vUV;void main(){vec4 p=texture2D(uPhoto,vUV);float row=1.-vUV.y;float cut=smoothstep(row-.075,row+.04,uReveal*1.12-.05);vec2 cell=fract(gl_FragCoord.xy/(5.5*uDpr))-.5;float opening=smoothstep(length(cell)-.09,length(cell)+.04,cut*.86);float mask=mix(opening,1.,smoothstep(.86,1.,cut));if(uReveal>=.999)mask=1.;if(uReveal<=.001)mask=0.;gl_FragColor=vec4(p.rgb,p.a*mask*(1.-smoothstep(.92,1.,row)*.85));}`;
// CPU fallback: same 3D point data, same camera and timeline, software rasterization.
let ctx, pix, layer, layerCtx, photoLayer, photoCtx, pW=0,pH=0, colors, cpuStatic;const kernel=Float32Array.from({length:512},(_,i)=>Math.exp(-i/64*2));
function setupCPU(){ctx=canvas.getContext('2d',{alpha:true});if(!ctx)throw Error('Canvas graphics are not available');layer=document.createElement('canvas');layerCtx=layer.getContext('2d');photoLayer=document.createElement('canvas');photoCtx=photoLayer.getContext('2d');let tmp=document.createElement('canvas');tmp.width=image.width;tmp.height=image.height;let c=tmp.getContext('2d');c.drawImage(image,0,0);colors=c.getImageData(0,0,tmp.width,tmp.height).data;count=data.length/8;
// Cache only invariant values, using double precision like the original JS math.
// The existing fallback sampling, resolution, color and particle kernel are retained.
cpuStatic=new Float64Array(count*9);
for(let i=0,j=0;i<data.length;i+=8,j+=9){
 const x=data[i],y=data[i+1],seed=data[i+6],head=smooth(-.19,-.075,y),row=.5-y;
 const ra=seed*6.2831853,rr=.058+(seed*71%1)*.022;
 // Same neck/body weights as WebGL, cached once for the software fallback.
 const body=lerp(.05,.20,smooth(-.45,-.20,y)),weight=lerp(body,1,head);
 cpuStatic[j]=weight;cpuStatic[j+1]=weight;
 cpuStatic[j+2]=Math.cos(ra)*rr;cpuStatic[j+3]=Math.sin(ra)*rr;
 cpuStatic[j+4]=.67+.33*(seed*19%1);cpuStatic[j+5]=1-.78*smooth(.91,1,row);
 cpuStatic[j+6]=1.18+.73*(seed*37%1);
 const u=Math.min(image.width-1,Math.max(0,Math.floor((x/1.776+.5)*image.width))),v=Math.min(image.height-1,Math.max(0,Math.floor(row*image.height)));
 cpuStatic[j+7]=(v*image.width+u)*4;cpuStatic[j+8]=.16+1.95*data[i+7];
}}
function smooth(a,b,x){let v=clamp((x-a)/(b-a));return v*v*(3-2*v)}
function renderCPU(w,h,aspect,scale,dpr,a,sweep){
 // Cap software pixel work to a practical resolution, with display-size compositing.
 let ratio=Math.min(1,760/h,1280/w), W=Math.round(w*ratio),H=Math.round(h*ratio);if(W!==pW||H!==pH){pW=W;pH=H;layer.width=W;layer.height=H;photoLayer.width=W;photoLayer.height=H;pix=layerCtx.createImageData(W,H)}
 if(progress>=.999){ctx.clearRect(0,0,w,h);let F=h*scale,off=aspect<.9?-.05:-1+scale,Y=h*(1-off)*.5-F*.5;ctx.drawImage(image,(w-F*1.776)/2,Y,F*1.776,F);return;}const P=pix.data;P.fill(0);const factor=H*scale, cx=W*.5, off=aspect<.9?-.05:-1+scale,cy=H*(1-off)*.5;let mouseX=mx*aspect/(2*scale),mouseY=(my-off)/(2*scale),rad=Math.max(.52,Math.min(1.5,factor/720));
 if(progress<.999){for(let i=0,jc=0;i<data.length;i+=8,jc+=9){if(i%24===16)continue;let x=data[i],y=data[i+1],z=data[i+2],nx=data[i+3],ny=data[i+4],nz=data[i+5],seed=data[i+6],bright=data[i+7],angle=yaw*cpuStatic[jc],tilt=pitch*cpuStatic[jc+1],co=Math.cos(angle),si=Math.sin(angle),cp=Math.cos(tilt),sp=Math.sin(tilt);let dz=z+.04,tx=co*x+si*dz,tz=-si*x+co*dz,ty=cp*(y+.115)-sp*tz-.115;let nnx=co*nx+si*nz,nnz=cp*(-si*nx+co*nz)+sp*ny,nny=cp*ny-sp*(-si*nx+co*nz);let row=.5-y,cut=smooth(row-.06,row+.045,progress*1.12-.05);tx=lerp(tx,x,cut);ty=lerp(ty,y,cut);let aa=smooth(seed*.34,seed*.34+.66,a);tx=lerp(cpuStatic[jc+2],tx,aa);ty=lerp(cpuStatic[jc+3],ty,aa);let facing=smooth(-.04,.40,nnz),rim=(1-Math.min(1,Math.abs(nnz)))**2.5,key=Math.max(0,(-.45*nnx+.65*nny+nnz)/1.274),light=Math.exp(-Math.hypot(tx-mouseX,ty-mouseY)*4)*(.45+.55*Math.max(0,nnz)),wave=sweep>1.1?0:Math.exp(-Math.pow((row-sweep)*15,2));let lum=cpuStatic[jc+8]*(.48+.74*key+.50*rim)+.36*light+.75*wave,alpha=lerp((.012+.988*facing)*cpuStatic[jc+4],.75,1-aa)*(1-smooth(.12,1,cut))*cpuStatic[jc+5];if(alpha<.005)continue;
 let R=235*lum,G=29*lum+17*Math.max(0,lum-.85),B=36*lum;if(cut>0){let j=cpuStatic[jc+7];R=lerp(R,colors[j],cut);G=lerp(G,colors[j+1],cut);B=lerp(B,colors[j+2],cut)}let sx=cx+tx*factor,sy=cy-ty*factor,ix=Math.floor(sx),iy=Math.floor(sy);if(ix<1||iy<1||ix>=W-2||iy>=H-2)continue;let fx=sx-ix,fy=sy-iy,size=(cpuStatic[jc+6]+.24*rim)*rad, sizeSq=size*size;
 for(let dy=-1;dy<=1;dy++){for(let dx=-1;dx<=1;dx++){let dd=((dx-fx)**2+(dy-fy)**2)/sizeSq,wt=kernel[Math.min(511,Math.floor(dd*64))]*alpha;if(wt<.025)continue;let j=((iy+dy)*W+ix+dx)*4;P[j]=Math.min(255,P[j]+R*wt);P[j+1]=Math.min(255,P[j+1]+G*wt);P[j+2]=Math.min(255,P[j+2]+B*wt);P[j+3]=Math.min(255,P[j+3]+255*wt)}}}}
 for(let j=0;j<P.length;j+=4){let a=P[j+3];if(a>0&&a<255){let k=255/a;P[j]=Math.min(255,P[j]*k);P[j+1]=Math.min(255,P[j+1]*k);P[j+2]=Math.min(255,P[j+2]*k)}}layerCtx.putImageData(pix,0,0);ctx.clearRect(0,0,w,h);
 if(progress>0){let iw=factor*1.776,ih=factor,x=cx-iw/2,y=cy-ih/2;photoCtx.clearRect(0,0,W,H);photoCtx.globalCompositeOperation='source-over';photoCtx.drawImage(image,x,y,iw,ih);if(progress<.999){let line=y+(progress*1.12-.05)*ih;photoCtx.globalCompositeOperation='destination-in';photoCtx.fillStyle='#fff';photoCtx.beginPath();photoCtx.rect(0,0,W,Math.max(0,line-ih*.06));let step=5.5*dpr*ratio;for(let gy=Math.max(0,Math.floor((line-ih*.06)/step)*step);gy<Math.min(H,line+ih*.075);gy+=step){let row=(gy-y)/ih,cut=smooth(row-.075,row+.04,progress*1.12-.05);let r=step*.76*cut;if(r<.1)continue;for(let gx=step*.5;gx<W;gx+=step){photoCtx.moveTo(gx+r,gy);photoCtx.arc(gx,gy,r,0,Math.PI*2)}}photoCtx.fill();photoCtx.globalCompositeOperation='source-over'}photoCtx.globalCompositeOperation='destination-in';let fade=photoCtx.createLinearGradient(0,y+ih*.92,0,y+ih);fade.addColorStop(0,'#fff');fade.addColorStop(1,'rgba(255,255,255,.15)');photoCtx.fillStyle=fade;photoCtx.fillRect(0,0,W,H);photoCtx.globalCompositeOperation='source-over';ctx.drawImage(photoLayer,0,0,w,h)}
 ctx.globalCompositeOperation='lighter';ctx.drawImage(layer,0,0,w,h);ctx.globalCompositeOperation='source-over';
}

let pp,ip,pbuf,qbuf,tex,count,locP={},locI={},attrP={},attrI={};
function setup(){pp=program(pointV,pointF);ip=program(photoV,photoF);for(let s of ['uSize','uMouse','uScale','uAspect','uYaw','uPitch','uTime','uAssemble','uReveal','uDpr','uSweep','uPhoto'])locP[s]=gl.getUniformLocation(pp,s);for(let s of ['uScale','uAspect','uReveal','uDpr','uPhoto'])locI[s]=gl.getUniformLocation(ip,s);for(const n of ['aPos','aNorm','aSeed','aBright'])attrP[n]=gl.getAttribLocation(pp,n);attrI.aQuad=gl.getAttribLocation(ip,'aQuad');pbuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pbuf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);count=data.length/8;qbuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qbuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);for(let k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);gl.enable(gl.BLEND);gl.clearColor(0,0,0,0);}
let resizeDirty=true, previousDpr=0, cssW=1, cssH=1;
function resize(){
 let dpr=Math.min(devicePixelRatio||1,!recording&&mobile.matches?(mobileLimited()?1:1.25):1.75);
 if(resizeDirty){cssW=Math.max(1,canvas.clientWidth);cssH=Math.max(1,canvas.clientHeight);}
 if(recording)dpr=Math.min(dpr,.75,1280/cssW,720/cssH)*(qualityScale/.75);
 else if(progress<.999||busy){
   // Do not render millions of additional pixels just because the display
   // uses a high backing scale. Preserve the CSS size and all 78,000 dots.
   const pixelBudget=softwareGL||!gl?900000:mobile.matches?1100000:1900000;
   dpr=Math.min(dpr,1.25,Math.sqrt(pixelBudget/Math.max(1,cssW*cssH)))*qualityScale;
 }
 if(resizeDirty||dpr!==previousDpr){resizeDirty=false;previousDpr=dpr;let w=Math.max(1,Math.round(cssW*dpr)),h=Math.max(1,Math.round(cssH*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}}
 return dpr;
}
let frameTimer=0;
function requestFrame(){
 if(!ready||disposed||!visible||document.hidden||frame||frameTimer)return;
 const now=performance.now();if(now-last>150)last=now-16.67;
 // Sleep until near the next paint instead of polling every display frame.
 const delay=nextDraw?Math.max(0,nextDraw-now-10):0;
 if(delay>1)frameTimer=window.setTimeout(()=>{frameTimer=0;if(ready&&!disposed&&visible&&!document.hidden&&!frame)frame=requestAnimationFrame(render);},delay);
 else frame=requestAnimationFrame(render);
}
function wakeFrame(){if(frameTimer)window.clearTimeout(frameTimer);frameTimer=0;nextDraw=0;requestFrame();}
function stopFrame(){if(frame)cancelAnimationFrame(frame);if(frameTimer)window.clearTimeout(frameTimer);frame=frameTimer=0;resetSamples();updateDiagnostics(true);}
function invalidateSize(){resetPointerRect();resizeDirty=true;dirty=true;requestFrame();}
const sizeObserver=typeof ResizeObserver==='undefined'?null:new ResizeObserver(invalidateSize);
sizeObserver?.observe(host);window.addEventListener('resize',invalidateSize,{passive:true});
let dprQuery;
function watchDpr(){dprQuery?.removeEventListener('change',onDpr);dprQuery=matchMedia(`(resolution: ${devicePixelRatio||1}dppx)`);dprQuery.addEventListener('change',onDpr);}
function onDpr(){watchDpr();invalidateSize();}watchDpr();
let lastGradient=NaN, lastScanActive=false;
function syncVisibility(){root.classList.toggle('performance-offscreen',!visible||document.hidden);if(document.hidden){stopFrame();onSound('stop');}else if(visible){dirty=true;requestFrame();}}
document.addEventListener('visibilitychange',syncVisibility);
function attr(p,name,len,stride,off){let l=(p===pp?attrP:attrI)[name];if(l<0)return;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,len,gl.FLOAT,false,stride,off)}
function uniform(l,k,v){if(l[k]!==null&&l[k]!==undefined)gl.uniform1f(l[k],v)}
function rgb(a,b,t){return '#'+a.map((x,i)=>Math.round(lerp(x,b[i],t)).toString(16).padStart(2,'0')).join('')}
function render(now){frame=0;if(!ready||disposed||!visible||document.hidden)return;
 // Prioritize the display compositor: 30 Hz for interaction/reveal, 20 Hz
 // for slow idle drift. Software rendering gets a smaller budget. The
 // native cursor and CSS transitions still refresh independently.
 const t=(now-start)/1000;
 const budget=recording?30:!gl||softwareGL?20:mobile.matches?(mobileLimited()?20:24):!busy&&!touched&&t>2.05?20:30;
 if(drawBudget!==budget){drawBudget=budget;resetSamples();}
 if(nextDraw&&now+2<nextDraw){requestFrame();return;}
 const step=1000/budget;nextDraw=nextDraw&&now-nextDraw<step?nextDraw+step:now+step;
 const paintStart=performance.now();
 const dt=Math.min(.15,(now-last)/1000||.016);last=now;
  if(!busy&&progress===1&&target===1&&!dirty&&!resizeDirty){resetSamples();updateDiagnostics(true);return;}
 dirty=false;let active=progress<.001&&target===0&&t>0.85;
let ty=active?(touched?mx*.52:Math.sin(t*.58)*.055):0, tp=active?(touched?-my*.14:Math.sin(t*.41)*.026):0;if(reduced){ty=0;tp=0}yaw=lerp(yaw,ty,1-Math.exp(-dt*(busy?17:7)));pitch=lerp(pitch,tp,1-Math.exp(-dt*(busy?17:7)));if(busy&&now>=turnUntil){let u=reduced?1:clamp((now-turnUntil)/(target?920:760));progress=lerp(transitionFrom,target,u*u*(3-2*u));}if(busy&&progress===target&&now>=turnUntil){busy=false;enabled=true;onUI({busy:false,enabled:true,revealed:!!target,transition:0});}
const dpr=resize(),w=canvas.width,h=canvas.height,aspect=w/h,scale=Math.min(.94,aspect/1.15);
const scanActive=busy&&progress>.025&&progress<.975;if(scanActive!==lastScanActive){scan.classList.toggle('active',scanActive);lastScanActive=scanActive;}if(busy)scan.style.top=(100*((1-scale)/2+scale*progress))+'%';let a=reduced?1:clamp((t-.025)/.78),sweep=reduced?2:clamp((t-.75)/.65,0,2);
if(progress!==lastGradient){lastGradient=progress;topColor.setAttribute('stop-color',rgb([165,155,153],[235,37,53],progress));middleColor.setAttribute('stop-color',rgb([68,63,70],[86,12,25],progress));}
// Static portraits need no new frames. For a stationary pointer, stop only
// after the original assembly/sweep and easing have converged below 0.00001 rad.
// Idle drift uses the lighter draw budget above without changing its speed.
const settled=!busy&&((progress===1&&target===1)||(progress===0&&target===0&&t>=2.05&&(reduced||touched)&&Math.abs(yaw-ty)<.00001&&Math.abs(pitch-tp)<.00001));
if(!gl){renderCPU(w,h,aspect,scale,dpr,a,sweep);trackPaint(now,performance.now()-paintStart);if(t>0.855&&!busy&&!enabled){enabled=true;onUI({enabled:true});onSound('formed');}if(!settled||dirty)requestFrame();else {resetSamples();updateDiagnostics(true);}return;}
gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
if(progress>0){gl.useProgram(ip);gl.bindBuffer(gl.ARRAY_BUFFER,qbuf);attr(ip,'aQuad',2,0,0);uniform(locI,'uAspect',aspect);uniform(locI,'uScale',scale);uniform(locI,'uReveal',progress);uniform(locI,'uDpr',dpr);gl.uniform1i(locI.uPhoto,0);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disableVertexAttribArray(attrI.aQuad);}
if(progress<.999){gl.useProgram(pp);gl.bindBuffer(gl.ARRAY_BUFFER,pbuf);attr(pp,'aPos',3,32,0);attr(pp,'aNorm',3,32,12);attr(pp,'aSeed',1,32,24);attr(pp,'aBright',1,32,28);for(let [k,v] of Object.entries({uAspect:aspect,uScale:scale,uYaw:yaw,uPitch:pitch,uTime:t,uAssemble:a,uReveal:progress,uDpr:dpr,uSweep:sweep}))uniform(locP,k,v);gl.uniform2f(locP.uSize,w,h);gl.uniform2f(locP.uMouse,mx*aspect/(2*scale),(my-(aspect<.9?-.05:-1+scale))/(2*scale));gl.uniform1i(locP.uPhoto,0);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.POINTS,0,count);for(let n of ['aPos','aNorm','aSeed','aBright'])gl.disableVertexAttribArray(attrP[n]);}if(t>0.855&&!busy&&!enabled){enabled=true;onUI({enabled:true});onSound('formed');}trackPaint(now,performance.now()-paintStart);if(!settled||dirty)requestFrame();else {resetSamples();updateDiagnostics(true);}}
let pointerRect=null;
function resetPointerRect(){pointerRect=null;}
window.addEventListener('scroll',resetPointerRect,{passive:true});
function pointer(e){
 if(!visible||document.hidden||(!busy&&progress===1))return;
 const r=pointerRect||(pointerRect=root.getBoundingClientRect());
 const x=clamp((e.clientX-r.left)/r.width*2-1,-1,1),y=clamp(1-(e.clientY-r.top)/r.height*2,-1,1);
 if(touched&&x===mx&&y===my)return;
 const entering=!touched;mx=x;my=y;touched=true;dirty=true;
 if(entering)wakeFrame();else requestFrame();
}
function leave(){resetPointerRect();touched=false;if(progress!==1||busy){dirty=true;requestFrame();}}
function toggle(){if(!ready||busy||!enabled||disposed)return;target=target===0?1:0;busy=true;enabled=false;transitionFrom=progress;turnUntil=performance.now()+(target&&!reduced?140:0);onUI({busy:true,enabled:false,transition:target?1:-1});onSound(target?'reveal':'reverse');dirty=true;wakeFrame();}
function lost(e){e.preventDefault();ready=false;stopFrame();onSound('stop');onUI({error:'Graphics context lost. Reload the page to restore the sculpture.',enabled:false});}
function releaseGL(){if(!gl)return; if(pp)gl.deleteProgram(pp);if(ip)gl.deleteProgram(ip);if(pbuf)gl.deleteBuffer(pbuf);if(qbuf)gl.deleteBuffer(qbuf);if(tex)gl.deleteTexture(tex);}
async function init(){try{const [ab,bytes]=await Promise.all([getBinary(),getBytes(assetBase+'portrait.png')]);if(disposed)return;data=new Float32Array(ab);if(data.length!==78000*8)throw Error('Invalid dot data');portraitURL=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));image=await loadImage(portraitURL);if(disposed)return;if(gl){try{setup()}catch(e){console.warn('WebGL renderer unavailable; using Canvas fallback',e);releaseGL();canvas.removeEventListener('webglcontextlost',lost);const replacement=canvas.cloneNode();canvas.replaceWith(replacement);canvas=replacement;gl=null;setupCPU()}}else setupCPU();setPct(100);start=last=performance.now();ready=true;rendererName=gl?'WebGL':'Canvas fallback';
 if(gl){try{const ext=gl.getExtension('WEBGL_debug_renderer_info');if(ext){const name=String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));softwareGL=/swiftshader|llvmpipe|software|basic render/i.test(name);rendererName=softwareGL?'WebGL (software)':'WebGL';if(diagnostics)panel?.setAttribute('title',name);}}catch{}}
 onUI({loaded:true,renderer:gl?'webgl':'canvas'});if(visible&&!document.hidden&&!reduced)onSound('assembly');updateDiagnostics();requestFrame()}catch(e){if(disposed)return;abort.abort();console.error(e);onUI({loaded:true,error:e.message,enabled:false});}}
const REENTRY_THRESHOLD=.55, EXIT_THRESHOLD=.06;
// Re-arm only after almost the whole hero has left the viewport. Wait until
// most of the hero is visible again so the splash happens on screen, not below it.
// Returning to the hero resets to dots, even if the previous mode was portrait.
// Reduced-motion visitors keep their current mode and never get a replay.
function restartAssembly(now){
  stopFrame();target=progress=transitionFrom=0;busy=false;enabled=false;
  yaw=pitch=mx=my=0;touched=false;turnUntil=0;start=last=now;dirty=true;
  scan.classList.remove('active');lastScanActive=false;
  onUI({busy:false,enabled:false,revealed:false,transition:0});onSound('assembly');
}
const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(([entry])=>{
  if(disposed)return;const ratio=entry.intersectionRatio;
  if(!reduced&&ratio<=EXIT_THRESHOLD)replayArmed=true;
  if(replayArmed&&ratio>=REENTRY_THRESHOLD){
    replayArmed=false;visible=true;
    if(ready){restartAssembly(performance.now());requestFrame();}syncVisibility();
    return;
  }
  const next=entry.isIntersecting&&!replayArmed;
  if(next===visible)return;
  visible=next;
  if(!visible){stopFrame();touched=false;onSound('stop');}
  else if(ready){dirty=true;last=performance.now();requestFrame();}
  syncVisibility();
},{threshold:[0,EXIT_THRESHOLD,REENTRY_THRESHOLD]});observer?.observe(root);
root.addEventListener('pointermove',pointer,{passive:true});root.addEventListener('pointerdown',pointer,{passive:true});root.addEventListener('pointerleave',leave);canvas.addEventListener('webglcontextlost',lost);init();
return {toggle,dispose(){if(disposed)return;disposed=true;ready=false;observer?.disconnect();abort.abort();stopFrame();sizeObserver?.disconnect();window.removeEventListener('resize',invalidateSize);window.removeEventListener('scroll',resetPointerRect);dprQuery?.removeEventListener('change',onDpr);document.removeEventListener('visibilitychange',syncVisibility);root.removeEventListener('pointermove',pointer);root.removeEventListener('pointerdown',pointer);root.removeEventListener('pointerleave',leave);canvas.removeEventListener('webglcontextlost',lost);releaseGL();if(portraitURL)URL.revokeObjectURL(portraitURL);canvas.remove();}};

}
