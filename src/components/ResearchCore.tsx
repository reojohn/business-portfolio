import React, {useEffect, useId, useRef, useState} from 'react';
import ArrowIcon from './ArrowIcon';
import './ResearchCore.css';

const skills = [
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

type SkillId = typeof skills[number]['id'];
export type ResearchProject = {id: string; name: string};
type Props = {
  renderIcon: (item: string) => React.ReactNode;
  projects: readonly ResearchProject[];
  onOpenProject: (id: string, event: React.MouseEvent<HTMLButtonElement>) => void;
};

export default function ResearchCore({renderIcon, projects, onOpenProject}: Props) {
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

  return <div className="research-core" ref={root} data-highlight={highlighted ?? ''} data-visible={visible}>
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
      <div className="research-mecha">
        <img src={`${import.meta.env.BASE_URL}assets/ai-research-mecha.webp`} alt="White, charcoal and gold angular research mecha with a crimson energy core" width="648" height="1152" loading="lazy" decoding="async" draggable={false} />
      </div>
      <div className="research-wires" aria-hidden="true">
        {skills.map(skill => <div className={`research-wire research-wire--${skill.id}`} key={skill.id} data-wire={skill.id}>
          <i className="research-wire-path" />
          <i className="research-wire-node" />
        </div>)}
      </div>
      <div className="research-skills" role="group" aria-label="AI and research skills">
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
          <span>RELATED PROJECTS</span>
          <div>{detail.projects.map(id => {
            const project = projects.find(project => project.id === id);
            return project ? <button type="button" key={id} className="research-project-link" onClick={event => onOpenProject(id,event)}>{project.name}<ArrowIcon /></button> : null;
          })}</div>
        </div>
      </>}
    </div>
  </div>;
}
