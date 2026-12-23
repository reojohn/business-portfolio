import React, {useEffect,useRef,useState} from 'react';
import ArrowIcon from './ArrowIcon';
import ResearchCore, {type ResearchProject} from './ResearchCore';
import './SkillOpenCanvas.css';

type SkillGroup = {title:string; detail:string; items:readonly string[]};
const groups: SkillGroup[] = [
  {title:'Languages',detail:'The foundations of my applications and research.',items:['JavaScript','TypeScript','Python','HTML / CSS']},
  {title:'Frontend',detail:'Interactive interfaces and creative browser experiences.',items:['React','Vite','WebGL','HTML / CSS']},
  {title:'Backend',detail:'Application logic and service development.',items:['Python','FastAPI','PHP','Node.js']},
  {title:'Infrastructure & tools',detail:'Version control, deployment and development environments.',items:['Git / GitHub','Vercel','Ubuntu','Vite']},
  {title:'Databases',detail:'Persistent application data and storage.',items:['PostgreSQL','Supabase','SQLite']},
  {title:'AI & research',detail:'Exploring data, machine learning and practical applications.',items:['Python','Machine learning','Data analysis']},
];
const skillDetails: Record<string, {kind:string; text:string; color:string}> = {
  'JavaScript':{kind:'Language',text:'Browser logic and interactive behavior.',color:'#f7df1e'},
  'TypeScript':{kind:'Typed language',text:'Type-safe application development.',color:'#70abf5'},
  'Python':{kind:'Language',text:'Application logic, data and automation.',color:'#75b8ef'},
  'HTML / CSS':{kind:'Web foundations',text:'Semantic structure and responsive styling.',color:'#f48a6c'},
  'React':{kind:'UI library',text:'Component-based user interfaces.',color:'#61dafb'},
  'Vite':{kind:'Build tooling',text:'Fast frontend development workflows.',color:'#b49aff'},
  'WebGL':{kind:'Graphics API',text:'GPU-powered interactive browser graphics.',color:'#ff8198'},
  'FastAPI':{kind:'API framework',text:'Python-powered web services and APIs.',color:'#4bdac6'},
  'PHP':{kind:'Server-side language',text:'Dynamic web applications and server logic.',color:'#a9a7ed'},
  'Node.js':{kind:'JavaScript runtime',text:'JavaScript beyond the browser.',color:'#92cf75'},
  'Git / GitHub':{kind:'Version control',text:'Source history and collaboration.',color:'#f28a76'},
  'Vercel':{kind:'Deployment',text:'Web application hosting and delivery.',color:'#eeeaf0'},
  'Ubuntu':{kind:'Operating system',text:'Linux development and server environments.',color:'#f29166'},
  'PostgreSQL':{kind:'Relational database',text:'Structured data and SQL queries.',color:'#83a9ed'},
  'Supabase':{kind:'Backend platform',text:'Hosted database and application services.',color:'#6ce0aa'},
  'SQLite':{kind:'Embedded database',text:'Lightweight local data storage.',color:'#75c7ef'},
  'Machine learning':{kind:'Research',text:'Predictive models and model evaluation.',color:'#f492be'},
  'Data analysis':{kind:'Research',text:'Exploring datasets and interpreting results.',color:'#c1a0f8'},
};
function ExtraSkillIcon({item}:{item:string}) {
  if(item==='PHP')return <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><ellipse cx="24" cy="24" rx="23" ry="15" fill="#8993be"/><text x="24" y="29" fill="#15132a" textAnchor="middle" fontSize="19" fontStyle="italic" fontWeight="900" fontFamily="Arial,sans-serif">php</text></svg>;
  return <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M24 3 42 13.5V34.5L24 45 6 34.5V13.5Z" fill="#16291c" stroke="#83cf72" strokeWidth="2.6" strokeLinejoin="round"/><text x="24" y="30" fill="#a9e38c" textAnchor="middle" fontSize="19" fontWeight="800" fontFamily="Arial,sans-serif">JS</text></svg>;
}
export function SkillUniverse({renderIcon,projects,onOpenProject}:{renderIcon:(item:string)=>React.ReactNode; projects:readonly ResearchProject[]; onOpenProject:(id:string,event:React.MouseEvent<HTMLButtonElement>)=>void}) {
  const [active,setActive]=useState(0); const group=groups[active];
  const total=new Set(groups.flatMap(g=>g.items)).size;
  const research = group.title === 'AI & research';
  const frontend = group.title === 'Frontend';
  const backend = group.title === 'Backend';
  const infrastructure = group.title === 'Infrastructure & tools';
  const database = group.title === 'Databases';
  const language = group.title === 'Languages';
  const hasHud = research || frontend || backend || infrastructure || database || language;
  return <div className={`universe-layout universe-layout--open${hasHud ? ' universe-layout--research' : ''}`}>
    <div className="universe-menu" role="group" aria-label="Skill categories">
      <div className="universe-menu-label">TECHNICAL INDEX <span>06 DOMAINS</span></div>
      {groups.map((g,i)=><button key={g.title} type="button" className="experience-control universe-tab" aria-pressed={active===i} onClick={()=>setActive(i)}><small>0{i+1}</small><span>{g.title}<small>{g.items.length} technologies</small></span><ArrowIcon/></button>)}
      <div className="universe-index-summary"><strong>{total}</strong><span>UNIQUE SKILL ENTRIES<br/><small>Across six domains</small></span></div>
    </div>
    <div className={`universe-panel${hasHud ? ' universe-panel--research' : ''}`} aria-live="polite">
      <div className="universe-panel-head"><div><p className="experience-eyebrow">DOMAIN / 0{active+1}</p><h3>{group.title}</h3><p>{group.detail}</p></div><span className="universe-count">{String(group.items.length).padStart(2,'0')}<small>TOOLS</small></span></div>
      {hasHud ? <ResearchCore key={group.title} variant={frontend ? 'frontend' : backend ? 'backend' : infrastructure ? 'infrastructure' : database ? 'database' : language ? 'language' : 'research'} renderIcon={item=>item==='PHP'||item==='Node.js'?<ExtraSkillIcon item={item}/>:renderIcon(item)} projects={projects} onOpenProject={onOpenProject} /> : <ul className="universe-tiles">{group.items.map((item,i)=>{const detail=skillDetails[item];return <li key={item} style={{'--skill-tone':detail.color} as React.CSSProperties}><span className="universe-icon">{item==='PHP'||item==='Node.js'?<ExtraSkillIcon item={item}/>:renderIcon(item)}</span><span className="universe-tile-index">0{i+1}</span><div className="universe-tile-copy"><small>{detail.kind}</small><strong>{item}</strong><p>{detail.text}</p></div></li>})}</ul>}
    </div>
    <div className="universe-foot"><span>LEARN / BUILD / REFINE</span><span>{hasHud ? 'Select a skill to explore its projects.' : 'Explore another category to discover more.'}</span></div>
  </div>;
}
const chapters=[
  {title:'Foundations',sub:'Learning through building',text:'Developing practical skills through interfaces, programming and interactive web applications.',cards:[{title:'The explorer',body:'Weather Checker — exploring weather information and interactive interfaces.',id:'weather'},{title:'The problem solver',body:'CubeHero — turning a speedcubing interest into an interactive training experience.',id:'cube'}]},
  {title:'Building systems',sub:'From ideas to useful applications',text:'Connecting frontend design, APIs and data to solve everyday problems.',cards:[{title:'The full-stack builder',body:'Haven Home — household schedules, expenses, tasks and communication.',id:'haven'},{title:'The product builder',body:'Smart Sales — inventory, sales tracking and forecasting.',id:'sales'},{title:'The creative builder',body:'Jurassify — interactive exploration and gamified learning.',id:'jurassify'}]},
  {title:'Research & AI',sub:'Exploring intelligent systems',text:'Using data and AI to investigate practical research problems and decision support.',cards:[{title:'The researcher',body:'Dengue Intel — comparing machine learning models for dengue prediction.',id:'dengue'},{title:'The security builder',body:'AEGIS AI — threat analysis and defensive mitigation guidance.',id:'aegis'},{title:'The experimenter',body:'AERIS AI — an aerial imagery and computer vision research prototype.',id:'aeris'}]},
];
type ShelfProject = {id:string;name:string;number:string;category:string;description:string;live:string;repo:string};
export function Journey<T extends ShelfProject>({projects,renderArt,onOpen}:{projects:readonly T[];renderArt:(p:T)=>React.ReactNode;onOpen:(p:T,e:React.MouseEvent<HTMLButtonElement>)=>void}) {
  const [active,setActive]=useState(0);const chapter=chapters[active];
  return <section id="journey" className="p-section journey-section" aria-labelledby="journey-title">
    <div className="p-kicker"><span>04 / JOURNEY</span><span>LEARNING THROUGH BUILDING</span></div>
    <div className="section-heading"><h2 id="journey-title">My <em>journey.</em></h2><p>Three chapters of exploration, practical development and research.</p></div>
    <div className="journey-timeline">
      <div className="journey-tabs" role="group" aria-label="Journey chapters">{chapters.map((c,i)=><button key={c.title} type="button" className="experience-control" aria-pressed={active===i} onClick={()=>setActive(i)}><span className="journey-step-number">0{i+1}</span><span className="journey-step-copy"><small>CHAPTER 0{i+1}</small><strong>{c.title}</strong><span>{c.cards.length} projects</span></span><ArrowIcon/></button>)}</div>
      <div className="journey-intro"><span aria-hidden="true">0{active+1}</span><div><p className="experience-eyebrow">CHAPTER / {chapter.title}</p><h3>{chapter.sub}</h3><p>{chapter.text}</p></div><div className="journey-chapter-meta"><strong>0{chapter.cards.length}</strong><small>PROJECTS IN CHAPTER</small></div></div>
      <div className="journey-cards" key={active} role="region" aria-label="Projects in this chapter" tabIndex={0}>{chapter.cards.map((c,i)=>{const p=projects.find(p=>p.id===c.id);return <article key={c.id} className="journey-card"><div className="journey-card-art">{p&&renderArt(p)}<span className="journey-art-index">0{active+1} / 0{i+1}</span></div><div className="journey-card-copy"><p className="experience-eyebrow">{c.title}</p><h3>{p?.name||c.title}</h3><p>{c.body.replace(/^.*? — /,'').replace(/^./,letter=>letter.toUpperCase())}</p><div className="journey-card-actions">{p&&<button type="button" className="experience-control experience-link" onClick={e=>onOpen(p,e)}>View project <ArrowIcon/></button>}{p?.live&&<a className="experience-text-link" href={p.live} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.name} live project`}>Live <ArrowIcon/></a>}</div></div></article>})}</div>
      <p className="journey-mobile-hint">Swipe to explore the projects in this chapter.</p>
      <div className="journey-bottom"><span className="experience-eyebrow">CHAPTER 0{active+1} / 03</span><div className="journey-progress" aria-hidden="true">{chapters.map((c,i)=><span key={c.title} data-active={i===active}/>)}</div><button type="button" className="experience-control" onClick={()=>setActive((active+1)%chapters.length)}>{active===chapters.length-1?'First chapter':'Next chapter'} <ArrowIcon/></button></div>
    </div>
  </section>;
}
export function ProjectShelf<T extends ShelfProject>({projects,renderArt,onOpen,ranked=false}:{projects:readonly T[];renderArt:(p:T)=>React.ReactNode;onOpen:(p:T,e:React.MouseEvent<HTMLButtonElement>)=>void;ranked?:boolean}) {
  const strip=useRef<HTMLDivElement>(null);
  const move=(direction:number)=>{const el=strip.current;if(!el)return;const item=el.firstElementChild as HTMLElement|null;const gap=parseFloat(getComputedStyle(el).columnGap)||0;const step=(item?.offsetWidth||el.clientWidth)+gap;const max=el.scrollWidth-el.clientWidth;const next=el.scrollLeft+direction*step;el.scrollTo({left:direction>0&&el.scrollLeft>=max-3?0:direction<0&&el.scrollLeft<=3?max:Math.max(0,Math.min(max,next)),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};
  return <div className={`experience-shelf${ranked?' ranked-shelf':' originals-shelf'}`}><div className="shelf-header"><div><p className="experience-eyebrow">{ranked?'CURATED / SELECTED PROJECTS':'REO / PROJECT COLLECTION'}</p>{!ranked&&<h3>Originals<span>.</span></h3>}<p>{ranked?'Five selected projects across development, research and creative technology.':'Explore my original applications and research projects.'}</p></div><div className="shelf-arrows"><span className="shelf-total">{String(projects.length).padStart(2,'0')}<small>PROJECTS</small></span><button type="button" className="experience-control" aria-label={ranked?'Previous top picks':'Previous original projects'} onClick={()=>move(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button><button type="button" className="experience-control" aria-label={ranked?'Next top picks':'Next original projects'} onClick={()=>move(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button></div></div>
    <div className="shelf-track" ref={strip} role="region" aria-label={ranked?'Top picks gallery':'Originals gallery'} tabIndex={0}>{projects.map((p,i)=><article className="shelf-item" key={p.id}><div className="shelf-poster">{ranked&&<div className="shelf-rankband"><span className="shelf-rank" aria-hidden="true">{String(i+1).padStart(2,'0')}</span><div><small>REO / SELECTED</small><span>{p.category.split(' / ')[0]}</span></div><span className="shelf-rankmark" aria-hidden="true">✦</span></div>}{renderArt(p)}<div className="shelf-copy"><p className="experience-eyebrow">{ranked?'FEATURED PROJECT / '+p.number:'PROJECT / '+p.number}</p><h4>{p.name}</h4>{ranked&&<p className="shelf-pick-description">{p.description}</p>}{!ranked&&<><span className="shelf-category">{p.category}</span><p className="shelf-description">{p.description}</p></>}<div className="shelf-actions"><button type="button" className="experience-control experience-link" onClick={e=>onOpen(p,e)}>Overview <ArrowIcon/></button>{p.live&&<a href={p.live} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.name} live project`}>Live <ArrowIcon/></a>}</div></div></div></article>)}</div>
    <p className="shelf-hint">Swipe, scroll horizontally or use the arrow controls.</p></div>;
}


/** Image-led editorial gallery for Top Picks; Originals remains unchanged. */
export function CuratedPicks<T extends ShelfProject>({projects,renderArt,onOpen}:{projects:readonly T[];renderArt:(p:T)=>React.ReactNode;onOpen:(p:T,e:React.MouseEvent<HTMLButtonElement>)=>void}) {
  const track=useRef<HTMLDivElement>(null);
  const [visible,setVisible]=useState({first:0,last:0});
  const updateVisible=()=>{
    const el=track.current;if(!el)return;
    const left=el.scrollLeft,right=left+el.clientWidth;
    const items=Array.from(el.children) as HTMLElement[];
    const indices=items.flatMap((item,i)=>{
      const start=item.offsetLeft;
      const overlap=Math.min(right,start+item.offsetWidth)-Math.max(left,start);
      return overlap>=item.offsetWidth*.5?[i]:[];
    });
    if(indices.length){const first=indices[0],last=indices[indices.length-1];setVisible(old=>old.first===first&&old.last===last?old:{first,last});}
  };
  useEffect(()=>{
    const el=track.current;if(!el)return;
    updateVisible();
    const observer=new ResizeObserver(updateVisible);observer.observe(el);
    return ()=>observer.disconnect();
  },[projects.length]);
  const move=(direction:number)=>{
    const el=track.current;if(!el)return;
    const step=(el.firstElementChild as HTMLElement|null)?.offsetWidth||el.clientWidth;
    const gap=parseFloat(getComputedStyle(el).columnGap)||0;
    const max=Math.max(0,el.scrollWidth-el.clientWidth);
    const next=direction>0&&el.scrollLeft>=max-3?0:direction<0&&el.scrollLeft<=3?max:Math.max(0,Math.min(max,el.scrollLeft+direction*(step+gap)));
    el.scrollTo({left:next,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  };
  const number=(n:number)=>String(n).padStart(2,'0');
  return <div className="curated-picks">
    <div className="picks-toolbar">
      <div className="picks-collection"><span className="picks-diamond" aria-hidden="true"/><div><span className="picks-label">THE SELECTED COLLECTION</span><span className="picks-subtitle">Development · Research · Creative technology</span></div></div>
      <div className="picks-controls">
        <span className="picks-count"><strong>{number(projects.length)}</strong><small>PROJECTS</small></span>
        <button type="button" className="picks-nav" aria-label="Previous top picks" aria-controls="curated-picks-track" onClick={()=>move(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg></button>
        <button type="button" className="picks-nav" aria-label="Next top picks" aria-controls="curated-picks-track" onClick={()=>move(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button>
      </div>
    </div>
    <div className="picks-track" id="curated-picks-track" ref={track} onScroll={updateVisible} role="region" aria-label="Top picks gallery" tabIndex={0}>
      {projects.map((p,i)=><article className="picks-card" key={p.id} aria-label={`${i+1}. ${p.name}`}>
        <header className="picks-card-meta"><span className="picks-category">{p.category.split(' / ')[0]}</span></header>
        <div className="picks-ranked-art">
          <svg className="picks-rank" viewBox="0 0 110 150" preserveAspectRatio="xMinYMid meet" aria-hidden="true" focusable="false"><text x="5" y="132" textLength="100" lengthAdjust="spacingAndGlyphs">{i+1}</text></svg>
          <div className="picks-art-frame">{renderArt(p)}<span className="picks-art-corner" aria-hidden="true"/></div>
        </div>
        <div className="picks-card-body"><h4>{p.name}</h4><p>{p.description}</p>
          <div className="picks-card-actions"><button type="button" className="picks-overview" onClick={e=>onOpen(p,e)}>Project overview <ArrowIcon/></button>{p.live&&<a className="picks-live" href={p.live} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.name} live project`}>Live <ArrowIcon/></a>}</div>
        </div>
      </article>)}
    </div>
    <div className="picks-footer"><span className="picks-position" aria-live="polite">{number(visible.first+1)}{visible.last>visible.first?' — '+number(visible.last+1):''} <span>/ {number(projects.length)}</span></span><div className="picks-progress" aria-hidden="true">{projects.map((p,i)=><span key={p.id} data-visible={i>=visible.first&&i<=visible.last}/>)}</div><span className="picks-hint">Scroll to explore <span aria-hidden="true">→</span></span></div>
  </div>;
}
