import React, { memo, useEffect, useRef, useState } from 'react';
import ArrowIcon from './ArrowIcon';
import './ApproachTerminal.css';

const principles = [
  { title: 'Design with intent', description: 'Thoughtful interfaces with purpose behind every detail.', icon: '✦' },
  { title: 'Build with purpose', description: 'Turning ideas into practical systems people can actually use.', icon: '◧' },
  { title: 'Keep learning', description: 'Growing through experimentation, iteration and curiosity.', icon: null },
];
const titles = principles.map(p => `  "${p.title}",`);
// All snippets describe the same principles. Execution is a client-side visual simulation.
const languages = [
  { name: 'Python', mark: 'PY', file: 'approach.py', runtime: 'PYTHON 3', command: 'python approach.py', color: '#9ac9e6', source: ['# My development philosophy', 'def my_approach():', '  return [', ...titles.map(t => '  '+t), '  ]', 'for item in my_approach():', '  print(item)'] },
  { name: 'JavaScript', mark: 'JS', file: 'approach.js', runtime: 'JAVASCRIPT', command: 'node approach.js', color: '#ebca83', source: ['// My development philosophy', 'const approach = [', ...titles, '];', '', 'for (const item of approach)', '  console.log(item);'] },
  { name: 'TypeScript', mark: 'TS', file: 'approach.ts', runtime: 'TYPESCRIPT', command: 'tsc approach.ts && node approach.js', color: '#8db9ef', source: ['// My development philosophy', 'const approach: string[] = [', ...titles, '];', '', 'for (const item of approach)', '  console.log(item);'] },
  { name: 'Bash', mark: 'SH', file: 'approach.sh', runtime: 'BASH SHELL', command: 'bash approach.sh', color: '#b9d1a6', source: ['# My development philosophy', 'approach=(', ...titles.map(t => t.slice(0,-1)), ')', '', 'for item in "${approach[@]}"; do', '  printf "%s\\n" "$item"; done'] },
];
const typingMs = 3050;
const commandMs = 3300;
const revealMs = [3650, 4150, 4650];
const finishMs = 5050;
const cycleMs = 8700;
const allMs = cycleMs * languages.length;
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function highlight(line: string, visible: number) {
  const parts = line.split(/(^\s*\/\/.*$|^\s*#.*$|"[^"]*"|\b(?:def|return|for|in|const|of|do|done|string)\b|\b(?:my_approach|print|console|log|printf)\b)/g);
  let remaining = visible;
  return parts.map((part, i) => {
    const value = part.slice(0, Math.max(0, remaining));
    remaining -= part.length;
    const kind = /^\s*(#|\/\/)/.test(part) ? 'comment' : part.startsWith('"') ? 'string' : /^(def|return|for|in|const|of|do|done|string)$/.test(part) ? 'keyword' : /^(my_approach|print|console|log|printf)$/.test(part) ? 'function' : 'plain';
    return <span key={i} className={`approach-token-${kind}`}>{value}</span>;
  });
}

// React only rebuilds the line currently being typed; completed and empty
// lines retain their existing DOM throughout the animation.
const CodeLine = memo(function CodeLine({line,index,visible,cursor}:{line:string;index:number;visible:number;cursor:boolean}) {
  return <div className="approach-code-line" data-current={cursor}><span className="approach-line-no">{String(index+1).padStart(2,'0')}</span><span className="approach-code-text">{highlight(line,visible)}{cursor && <span className="approach-caret"/>}</span></div>;
});
const PrincipleCards = memo(function PrincipleCards({count}:{count:number}) {
  return <div className="about-foot about-cards approach-cards">
    {principles.map((p,i) => <div className="approach-card-reveal" data-visible={i < count} key={p.title}><div className="about-mini-card"><span className="about-mini-icon" aria-hidden="true">{p.icon ?? <ArrowIcon/>}</span><div><span className="approach-card-index" aria-hidden="true">0{i+1} / {i < count ? 'GENERATED' : 'PENDING'}</span><strong>{p.title}</strong><p>{p.description}</p></div><span className="approach-card-check" aria-hidden="true">{i < count ? '✓' : '·'}</span></div></div>)}
  </div>;
});
const sourceLengths=languages.map(language=>language.source.join('\n').length);

export default function ApproachTerminal() {
  const terminal = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(0);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(reduceMotion);
  const animate = visible && pageVisible && !paused && !reduced;
  const index = Math.floor(position / cycleMs);
  const language = languages[index];
  const elapsed = reduced ? finishMs : position % cycleMs;
  const done = elapsed >= finishMs;
  const running = elapsed >= commandMs;
  const count = revealMs.filter(time => elapsed >= time).length;
  const typed = Math.floor(sourceLengths[index] * Math.max(0, Math.min(elapsed / typingMs, 1)));
  const status = reduced ? 'STATIC' : paused ? 'PAUSED' : done ? 'COMPLETE' : running ? 'RUNNING' : visible ? 'TYPING' : 'READY';

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onReduce = () => setReduced(media.matches);
    const onVisibility = () => setPageVisible(!document.hidden);
    media.addEventListener('change', onReduce);
    document.addEventListener('visibilitychange', onVisibility);
    let observer: IntersectionObserver | undefined;
    if ('IntersectionObserver' in window && terminal.current) {
      observer = new IntersectionObserver(entries => setVisible(entries.some(entry => entry.isIntersecting)), { threshold: 0.12 });
      observer.observe(terminal.current);
    } else setVisible(true);
    return () => { observer?.disconnect(); media.removeEventListener('change', onReduce); document.removeEventListener('visibilitychange', onVisibility); };
  }, []);

  useEffect(() => {
    if (!animate) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      if (dt >= 40) {
        last = now;
        setPosition(p => (p + Math.min(dt, 120)) % allMs);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animate]);

  let offset = 0;
  return <div className="approach-experience" data-paused={!animate}>
    <div className="approach-terminal" ref={terminal} style={{'--at-language':language.color} as React.CSSProperties}>
      <div className="approach-terminal-bar">
        <div className="approach-window-dots" aria-hidden="true"><i/><i/><i/></div>
        <div className="approach-file"><span aria-hidden="true">&lt;/&gt;</span> <b>Approach Studio</b><small> / LIVE CODE</small></div>
        <div className="approach-terminal-actions">
          <span className="approach-status" data-complete={done}><i/>{status}</span>
          {!reduced && <button type="button" className="approach-run" onClick={() => setPaused(p => !p)} aria-label={paused ? 'Resume approach animation' : 'Pause approach animation'}><span aria-hidden="true">{paused ? '▷' : 'Ⅱ'}</span>{paused ? 'Resume' : 'Pause'}</button>}
        </div>
      </div>
      <div className="approach-language-bar">
        <div className="approach-language-tabs" role="group" aria-label="Choose a coding language">
          {languages.map((lang,i) => <button type="button" className="approach-language" key={lang.name} aria-pressed={index === i} onClick={() => setPosition(i * cycleMs + (paused ? finishMs : 0))} style={{'--tab-color':lang.color} as React.CSSProperties}><span aria-hidden="true">{lang.mark}</span>{lang.name}</button>)}
        </div>
        <span className="approach-cycle"><span aria-hidden="true">↻</span> {reduced ? 'STATIC' : paused ? 'PAUSED' : 'AUTO LOOP'} <b>{String(index+1).padStart(2,'0')}/{String(languages.length).padStart(2,'0')}</b></span>
      </div>
      <div className="approach-terminal-body">
        <div className="approach-editor" aria-label={`${language.name} code: My development philosophy`}>
          <div className="approach-pane-label"><span><i/> {language.file}</span><span>{language.runtime}</span></div>
          <div className="approach-code" aria-hidden="true">{language.source.map((line,i) => {
            const n = Math.max(0, Math.min(line.length, typed - offset));
            const cursor = !reduced && elapsed < typingMs && typed >= offset && typed <= offset + line.length;
            offset += line.length + 1;
            return <CodeLine key={i} line={line} index={i} visible={n} cursor={cursor}/>;
          })}</div>
          <pre className="approach-sr-only">{language.source.join('\n')}</pre>
        </div>
        <div className="approach-console">
          <div className="approach-pane-label"><span><i/> OUTPUT CONSOLE</span><span>SIMULATION</span></div>
          <div className="approach-console-text" aria-hidden="true">
            <div className="approach-command"><span>$</span> {running ? language.command : 'Awaiting execution…'}</div>
            {principles.map((p,i) => <div className="approach-output-line" data-visible={i < count} key={p.title}><span>✓</span> {p.title}</div>)}
            <div className="approach-exit" data-visible={done}><span>●</span> Process finished · exit code 0</div>
          </div>
          <div className="approach-console-footer"><span>{done ? 'ALL PRINCIPLES GENERATED' : 'COMPILING THE APPROACH'}</span><span>{String(count).padStart(2,'0')} / 03</span></div>
          <div className="approach-progress" aria-hidden="true"><span style={{width:`${Math.min(1,elapsed / finishMs) * 100}%`}}/></div>
        </div>
      </div>
      <div className="approach-terminal-footer"><span><i/> ONE PHILOSOPHY · FOUR LANGUAGES</span><div className="approach-segments" aria-hidden="true">{languages.map((lang,i) => <span key={lang.name} data-active={i === index}><i style={{width:i === index ? `${reduced ? 100 : elapsed / cycleMs * 100}%` : i < index ? '100%' : '0%'}}/></span>)}</div><span className="approach-next">{reduced ? 'REDUCED MOTION' : `NEXT / ${languages[(index+1)%languages.length].name.toUpperCase()}`}</span></div>
    </div>
    <div className="approach-output-heading"><span><i/> OUTPUT / MY PRINCIPLES</span><span>{String(count).padStart(2,'0')} / 03</span></div>
    <PrincipleCards count={count}/>
  </div>;
}
