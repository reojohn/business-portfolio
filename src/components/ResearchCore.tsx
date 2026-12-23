import React, {useEffect, useId, useRef, useState} from 'react';
import ArrowIcon from './ArrowIcon';
import './ResearchCore.css';
import './FrontendCore.css';
import './BackendCore.css';
import './InfrastructureCore.css';
import './DatabaseCore.css';
import './LanguageCore.css';

const researchSkills = [
  {
    id: 'python', title: 'Python', subtitle: 'Processing & automation', tone: '#75b8ef',
    description: 'Application logic, data preparation and automation for research workflows.',
    projects: ['dengue', 'aegis', 'aeris'],
  },
  {
    id: 'ml', title: 'Machine learning', subtitle: 'Intelligence & prediction', tone: '#f492be',
    description: 'Comparing predictive models, evaluating results and exploring intelligent systems.',
    projects: ['dengue', 'aegis', 'aeris'],
  },
  {
    id: 'analysis', title: 'Data analysis', subtitle: 'Analytics & interpretation', tone: '#c1a0f8',
    description: 'Exploring datasets, interpreting model results and turning findings into useful insights.',
    projects: ['dengue', 'aegis', 'sales'],
  },
] as const;

// The Frontend HUD uses the existing Research interaction and card system.
const frontendSkills = [
  {id:'react', title:'React', subtitle:'UI components', tone:'#61dafb',
    description:'Building reusable components and interactive, state-driven interfaces.',
    projects:['haven','jurassify','aeris']},
  {id:'vite', title:'Vite', subtitle:'Build tooling', tone:'#b49aff',
    description:'Fast development feedback and optimized production builds for frontend applications.',
    projects:['haven'], portfolioLink:{href:'#hero',label:'This portfolio'}},
  {id:'webgl', title:'WebGL', subtitle:'GPU graphics', tone:'#ff8198',
    description:'GPU-powered browser visuals, including the interactive particle portrait on this portfolio.',
    projects:[], portfolioLink:{href:'#hero',label:'Interactive portrait'}},
  {id:'html-css', title:'HTML / CSS', subtitle:'Web structure', tone:'#f48a6c',
    description:'Semantic markup, responsive styling and accessible interface layouts.',
    projects:['weather','haven','jurassify']},
] as const;
// Backend processing core: the four existing Backend technologies.
const backendSkills = [
  {id:'backend-python', title:'Python', subtitle:'Processing core', tone:'#75b8ef',
    description:'Application logic, data processing and automation for services and research.',
    projects:['dengue','aegis','aeris','haven']},
  {id:'backend-fastapi', title:'FastAPI', subtitle:'API services', tone:'#4bdac6',
    description:'Building Python-powered web APIs that connect interfaces, application logic and data.',
    projects:['haven','aeris']},
  {id:'backend-php', title:'PHP', subtitle:'Server logic', tone:'#a9a7ed',
    description:'Server-side scripting for dynamic pages, request handling and web application logic.',
    projects:[], portfolioLink:{href:'#work',label:'Browse projects'}},
  {id:'backend-node', title:'Node.js', subtitle:'Runtime engine', tone:'#92cf75',
    description:'Running JavaScript outside the browser for server-side logic, asynchronous tasks and tooling.',
    projects:[], portfolioLink:{href:'#work',label:'Browse projects'}},
] as const;
// Infrastructure control station: existing deployment and developer tooling.
const infrastructureSkills = [
  {id:'infra-git', title:'Git / GitHub', subtitle:'Version control', tone:'#f28a76',
    description:'Tracking source changes, organizing repositories and collaborating on application development.',
    projects:['cube','haven','jurassify']},
  {id:'infra-vercel', title:'Vercel', subtitle:'Deployment', tone:'#eeeaf0',
    description:'Publishing web applications and managing production deployments.',
    projects:['cube','haven','weather','aeris']},
  {id:'infra-ubuntu', title:'Ubuntu', subtitle:'Linux environments', tone:'#f29166',
    description:'Working with Linux development environments, command-line tools and server configuration.',
    projects:[], portfolioLink:{href:'#work',label:'Browse projects'}},
  {id:'infra-vite', title:'Vite', subtitle:'Build tooling', tone:'#b49aff',
    description:'Fast local development workflows and production builds for modern web interfaces.',
    projects:['haven'], portfolioLink:{href:'#hero',label:'This portfolio'}},
] as const;
// Database core: the three technologies in the existing Databases domain.
const databaseSkills = [
  {id:'db-postgresql', title:'PostgreSQL', subtitle:'Relational database', tone:'#83a9ed',
    description:'Designing structured relational data and querying records with SQL.',
    projects:['haven']},
  {id:'db-supabase', title:'Supabase', subtitle:'Hosted data services', tone:'#6ce0aa',
    description:'Using a hosted PostgreSQL database and backend services to support web applications.',
    projects:['haven']},
  {id:'db-sqlite', title:'SQLite', subtitle:'Embedded storage', tone:'#75c7ef',
    description:'Working with lightweight embedded databases and local persistence during application development.',
    projects:['haven']},
] as const;
// Language operator: one interactive card per approved glass window.
const languageSkills = [
  {id:'lang-javascript', title:'JavaScript', subtitle:'Interactive logic', tone:'#f7df1e',
    description:'Writing browser logic, interactive behavior and dynamic application workflows.',
    projects:[], portfolioLink:{href:'#hero', label:'Interactive portfolio'}},
  {id:'lang-typescript', title:'TypeScript', subtitle:'Type-safe code', tone:'#70abf5',
    description:'Building maintainable applications with static types, reusable components and clear interfaces.',
    projects:[], portfolioLink:{href:'#hero', label:'This portfolio'}},
  {id:'lang-python', title:'Python', subtitle:'Logic & automation', tone:'#75b8ef',
    description:'Developing application logic, automation, data processing and machine learning workflows.',
    projects:['haven','dengue','aegis','aeris']},
  {id:'lang-html-css', title:'HTML / CSS', subtitle:'Web foundations', tone:'#f48a6c',
    description:'Structuring pages with semantic markup and creating responsive, accessible interfaces through styling.',
    projects:['weather','haven','jurassify']},
] as const;
type SkillId = (typeof researchSkills[number] | typeof frontendSkills[number] | typeof backendSkills[number] | typeof infrastructureSkills[number] | typeof databaseSkills[number] | typeof languageSkills[number])['id'];
export type ResearchProject = {id: string; name: string};
type Props = {
  variant?: 'research' | 'frontend' | 'backend' | 'infrastructure' | 'database' | 'language';
  renderIcon: (item: string) => React.ReactNode;
  projects: readonly ResearchProject[];
  onOpenProject: (id: string, event: React.MouseEvent<HTMLButtonElement>) => void;
};

export default function ResearchCore({variant = 'research', renderIcon, projects, onOpenProject}: Props) {
  const frontend = variant === 'frontend';
  const backend = variant === 'backend';
  const infrastructure = variant === 'infrastructure';
  const database = variant === 'database';
  const language = variant === 'language';
  const skills = frontend ? frontendSkills : backend ? backendSkills : infrastructure ? infrastructureSkills : database ? databaseSkills : language ? languageSkills : researchSkills;
  const [selected, setSelected] = useState<SkillId | null>(null);
  const [hovered, setHovered] = useState<SkillId | null>(null);
  const [focused, setFocused] = useState<SkillId | null>(null);
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const detailId = useId();
  const highlighted = hovered ?? focused ?? selected;
  const detail = skills.find(skill => skill.id === selected);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    if (!('IntersectionObserver' in window)) {setVisible(true); return;}
    const observer = new IntersectionObserver(entries => {
      setVisible(entries.some(entry => entry.isIntersecting));
    }, {rootMargin: '30px'});
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div className={`research-core${frontend ? ' frontend-core' : backend ? ' backend-core' : infrastructure ? ' infrastructure-core' : database ? ' database-core' : language ? ' language-core' : ''}`} ref={root} data-highlight={highlighted ?? ''} data-visible={visible}>
    <div className="research-core-stage">
      <div className="research-hud" aria-hidden="true">
        <i className="research-hud-ring research-hud-ring--outer" />
        <i className="research-hud-ring research-hud-ring--inner" />
        <i className="research-hud-ticks" />
        <i className="research-hud-axis" />
        <i className="research-hud-cross research-hud-cross--top" />
        <i className="research-hud-cross research-hud-cross--left" />
        <i className="research-hud-cross research-hud-cross--right" />
        <i className="research-hud-cross research-hud-cross--bottom" />
      </div>
      <div className="research-floor" aria-hidden="true" />
      <div className={frontend ? 'research-mecha frontend-room' : backend ? 'research-mecha backend-processor' : infrastructure ? 'research-mecha infrastructure-station' : database ? 'research-mecha database-station' : language ? 'research-mecha language-operator' : 'research-mecha'}>
        {frontend
          ? <img src={`${import.meta.env.BASE_URL}assets/frontend-room.webp`} alt="Isometric grayscale living room diorama with walls, sofas, lamps and a coffee table" width="800" height="729" loading="lazy" decoding="async" draggable={false} />
          : backend
            ? <img src={`${import.meta.env.BASE_URL}assets/backend-core.webp`} alt="Layered graphite glass processor with crimson illuminated circuitry" width="800" height="585" loading="lazy" decoding="async" draggable={false} />
            : infrastructure
              ? <img src={`${import.meta.env.BASE_URL}assets/infrastructure-station.webp`} alt="Clear glass command station with a white dashboard, GitHub at the top, Vite on the left, Vercel on the right and Ubuntu on the lower cube" width="800" height="600" loading="lazy" decoding="async" draggable={false} />
              : database
                ? <img src={`${import.meta.env.BASE_URL}assets/database-station.webp`} alt="Three crimson database server stacks with PostgreSQL, Supabase and SQLite emblems, a white dashboard and transparent database-schema glass panel" width="800" height="800" loading="lazy" decoding="async" draggable={false} />
                : language
                  ? <img src={`${import.meta.env.BASE_URL}assets/language-operator.webp`} alt="Crimson and white code operator standing on a scanning platform surrounded by four clear glass code windows" width="700" height="1165" loading="lazy" decoding="async" draggable={false} />
                  : <img src={`${import.meta.env.BASE_URL}assets/ai-research-mecha.webp`} alt="White, charcoal and gold angular research mecha with a crimson energy core" width="648" height="1152" loading="lazy" decoding="async" draggable={false} />}
      </div>
      <div className="research-wires" aria-hidden="true">
        {skills.map(skill => <div className={`research-wire research-wire--${skill.id}`} key={skill.id} data-wire={skill.id} data-highlighted={(frontend || backend || infrastructure || database || language) && highlighted === skill.id}>
          <i className="research-wire-path" />
          <i className="research-wire-node" />
        </div>)}
      </div>
      <div className="research-skills" role="group" aria-label={frontend ? "Frontend skills" : backend ? "Backend skills" : infrastructure ? "Infrastructure and tools skills" : database ? "Database skills" : language ? "Language skills" : "AI and research skills"}>
        {skills.map(skill => <button type="button" key={skill.id}
          className={`research-skill research-skill--${skill.id}`}
          data-skill={skill.id} data-highlighted={highlighted === skill.id}
          style={{'--research-tone': skill.tone} as React.CSSProperties}
          aria-expanded={selected === skill.id} aria-controls={detailId}
          onPointerEnter={event => {if (event.pointerType === 'mouse') setHovered(skill.id);}}
          onPointerLeave={() => setHovered(value => value === skill.id ? null : value)}
          onFocus={() => setFocused(skill.id)}
          onBlur={() => setFocused(value => value === skill.id ? null : value)}
          onClick={() => setSelected(value => value === skill.id ? null : skill.id)}>
          <span className="research-skill-icon" aria-hidden="true">{renderIcon(skill.title)}</span>
          <span className="research-skill-copy"><strong>{skill.title}</strong><small>{skill.subtitle}</small></span>
        </button>)}
      </div>
    </div>
    <div id={detailId} className="research-details" hidden={!detail} aria-live="polite">
      {detail && <>
        <div className="research-detail-copy"><strong>{detail.title}</strong><p>{detail.description}</p></div>
        <div className="research-detail-projects">
          <span>{language && detail.projects.length === 0 ? 'PORTFOLIO EXAMPLE' : (backend || infrastructure) && detail.projects.length === 0 ? 'EXPLORE PROJECTS' : 'RELATED PROJECTS'}</span>
          <div>{detail.projects.map(id => {
            const project = projects.find(project => project.id === id);
            return project ? <button type="button" key={id} className="research-project-link" onClick={event => onOpenProject(id,event)}>{project.name}<ArrowIcon /></button> : null;
          })}{'portfolioLink' in detail && <a className={`research-project-link ${backend ? 'backend-portfolio-link' : infrastructure ? 'infra-portfolio-link' : language ? 'language-portfolio-link' : 'frontend-portfolio-link'}`} href={detail.portfolioLink.href}>{detail.portfolioLink.label}<ArrowIcon /></a>}</div>
        </div>
      </>}
    </div>
  </div>;
}
