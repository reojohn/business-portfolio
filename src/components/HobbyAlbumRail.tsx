import React, { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import './HobbyAlbumRail.css';
import {useTouchPerformance} from './useTouchPerformance';

export type HobbyAlbum = {
  src: string;
  mobileSrc?: string;
  alt: string;
  title: string;
  subtitle: string;
  kind: 'cube' | 'chess' | 'sudoku' | 'puzzles';
  badge: string;
  trait: string;
};

// Vector collectibles: no image requests, fonts, or additional dependencies.
function HobbyEmblem({ kind }: { kind: HobbyAlbum['kind'] }) {
  return <svg className="hobby-focus-emblem" viewBox="0 0 96 96" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind === 'cube' && <>
      <path d="M48 8 84 28 84 68 48 88 12 68 12 28Z" fill="#7d233b" fillOpacity=".35"/>
      <path d="M12 28 48 48 84 28 M48 48V88 M24 21 60 41 M36 15 72 35 M60 15 24 35 M72 21 36 41 M12 41.3 48 61.3 84 41.3 M12 54.6 48 74.6 84 54.6 M24 34.7V74.7 M36 41.3V81.3 M60 41.3V81.3 M72 34.7V74.7"/>
      <path d="M48 8 60 15 48 22 36 15Z" fill="currentColor" fillOpacity=".45"/>
    </>}
    {kind === 'chess' && <>
      <path d="M25 82H76L71 73H31Z M35 73C35 62 41 56 53 47L43 42 34 48 21 40 36 22 40 12 51 18C69 20 77 33 76 48L70 73Z" fill="#7d233b" fillOpacity=".36"/>
      <path d="M48 29H51 M55 22C69 28 71 38 68 50 M24 82V88H77V82"/>
    </>}
    {kind === 'sudoku' && <>
      <rect x="9" y="9" width="78" height="78" rx="4" fill="#7d233b" fillOpacity=".18"/>
      {Array.from({length:8},(_,i)=><path key={i} d={`M${9+(i+1)*78/9} 9V87 M9 ${9+(i+1)*78/9}H87`} strokeWidth={(i+1)%3===0?1.6:.45} opacity={(i+1)%3===0?1:.55}/>)}
      {[[0,0,'5'],[2,1,'3'],[5,0,'7'],[1,4,'8'],[4,4,'9'],[7,3,'2'],[2,7,'6'],[6,8,'4'],[8,6,'1']].map(([x,y,n],i)=><text key={i} x={13.33+Number(x)*78/9} y={15.7+Number(y)*78/9} textAnchor="middle" stroke="none" fill="currentColor" fontSize="7" fontFamily="monospace">{n}</text>)}
    </>}
    {kind === 'puzzles' && <>
      <path d="M19 20H37C32 11 39 6 47 6S62 11 57 20H76V38C85 33 90 40 90 48S85 63 76 58V76H58C63 85 56 90 48 90S33 85 38 76H19V58C28 63 33 56 33 48S28 33 19 38Z" fill="#7d233b" fillOpacity=".35"/>
      <path d="M25 25H36 M70 25V36 M70 70H59 M25 70V62" opacity=".6"/>
    </>}
  </svg>;
}

// Compact, high-contrast icons designed specifically for the reveal control.
function HobbyControlIcon({ kind }: { kind: HobbyAlbum['kind'] }) {
  return <svg className="hobby-control-icon" data-hobby-icon={kind} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {kind === 'cube' && <>
      <path d="M16 3 28 9.5v13L16 29 4 22.5v-13Z" fill="currentColor" fillOpacity=".08"/>
      <path d="M4 9.5 16 16 28 9.5 M16 16V29 M8 7.33 20 13.83 M12 5.17 24 11.67 M20 5.17 8 11.67 M24 7.33 12 13.83 M4 13.83 16 20.33 28 13.83 M4 18.17 16 24.67 28 18.17 M8 11.67v13 M12 13.83v13 M20 13.83v13 M24 11.67v13" strokeWidth="1.05"/>
    </>}
    {kind === 'chess' && <>
      <path d="M8 25h16l2 4H6l2-4Zm2 0c0-4 2-7 7-11l-3-2-4 3-4-4 5-5 1-3 4 2c7 0 10 5 10 10l-3 10Z" fill="currentColor" fillOpacity=".12"/>
      <path d="M15 8h.1 M18 7c4 1 6 4 6 8"/>
    </>}
    {kind === 'sudoku' && <>
      <rect x="3.5" y="3.5" width="25" height="25" rx="2.5" fill="currentColor" fillOpacity=".06"/>
      <path d="M11.83 4v24 M20.17 4v24 M4 11.83h24 M4 20.17h24" strokeWidth="1.15"/>
      <g fill="currentColor" stroke="none" fontFamily="Arial,sans-serif" fontSize="7" fontWeight="700" textAnchor="middle"><text x="7.7" y="10.1">5</text><text x="16" y="18.5">9</text><text x="24.3" y="26.7">3</text><text x="24.3" y="10.1">7</text></g>
    </>}
    {kind === 'puzzles' && <path d="M6 6h7a3.5 3.5 0 1 1 6 0h7v7a3.5 3.5 0 1 1 0 6v7h-7a3.5 3.5 0 1 0-6 0H6v-7a3.5 3.5 0 1 0 0-6Z" fill="currentColor" fillOpacity=".12"/>}
  </svg>;
}

// Independent CSS/React gallery inspired by the portfolio's Royal Obsidian design.
export default function HobbyAlbumRail({ items }: { items: readonly HobbyAlbum[] }) {
  const lite = useTouchPerformance();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  // Reduced-motion visitors start with autoplay off, but can opt in using
  // the control without re-enabling decorative animations.
  const [paused, setPaused] = useState(reduced);
  const [pageVisible, setPageVisible] = useState(() => typeof document === 'undefined' || !document.hidden);
  const stage = useRef<HTMLDivElement>(null);
  const lastScroll = useRef(-Infinity);
  const gesture = useRef<{ x: number; y: number; id: number } | null>(null);
  const suppressClick = useRef(0);
  const count = items.length;
  const go = (i: number) => { setPlaying(false); setIndex((i % count + count) % count); };

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    // Observe the actual artwork, not the taller carousel/control wrapper.
    // Scrolling past the gallery should not cause an automatic card turn.
    const observer = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio >= .35), { threshold: [0, .35] })
      : null;
    if (observer) observer.observe(el); else setVisible(true);
    const m = window.matchMedia('(prefers-reduced-motion: reduce)');
    const motion = () => {
      setReduced(m.matches);
      if (m.matches) setPaused(true);
    };
    const visibility = () => setPageVisible(!document.hidden);
    m.addEventListener('change', motion);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      observer?.disconnect();
      m.removeEventListener('change', motion);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);

  useEffect(() => {
    if (!lite || !visible || !pageVisible) return;
    // Ref only: no React updates on scroll. The autoplay callback backs off
    // if the visitor is still scrolling through the page.
    const scroll = () => { lastScroll.current = performance.now(); };
    window.addEventListener('scroll', scroll, {passive:true});
    return () => window.removeEventListener('scroll', scroll);
  }, [lite, visible, pageVisible]);

  const canAutoplay = visible && pageVisible && !paused && !hover && !focused && !playing && count > 1;
  useEffect(() => {
    if (!canAutoplay) return;
    let timer = 0;
    const advance = () => {
      if (lite && performance.now() - lastScroll.current < 300) {
        timer = window.setTimeout(advance, 500);
        return;
      }
      setIndex(i => (i + 1) % count);
    };
    timer = window.setTimeout(advance, 1500);
    return () => window.clearTimeout(timer);
  }, [index, canAutoplay, count, lite]);

  if (!count) return null;
  const active = items[index];
  const autoState = paused ? 'paused' : canAutoplay ? 'on' : 'waiting';
  const toggleAutoplay = () => {
    if (paused) {
      // Explicit resume also closes any revealed collectible, so it cannot
      // silently block the next automatic card turn. Keep keyboard focus.
      setPlaying(false);
      setFocused(false);
    }
    setPaused(!paused);
  };
  const select = (i: number) => {
    if (i === index) setPlaying(p => !p);
    else go(i);
  };

  return (
    <div
      className="hobby-album"
      data-performance={lite ? 'lite' : 'full'}
      role="region"
      aria-label="Interactive hobby gallery"
      aria-roledescription="carousel"
      data-active-motion={visible && pageVisible && !reduced}
      data-revealed={playing}
      // Mouse clicks must not leave autoplay blocked by persistent DOM
      // focus. Keyboard focus on other controls still temporarily stops it.
      onFocusCapture={e => {
        const target = e.target;
        setFocused(target instanceof HTMLElement && target.matches(':focus-visible') && !target.classList.contains('hobby-album-auto'));
      }}
      onPointerDownCapture={() => setFocused(false)}
      onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}
      onKeyDown={e => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          go(index + (e.key === 'ArrowLeft' ? -1 : 1));
        }
      }}
    >
      <div className="hobby-album-top">
        <span><i /> THE PERSONAL COLLECTION</span>
        <span>VOL. {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
      </div>

      <div
        className="hobby-album-stage"
        ref={stage}
        // Only hover over the artwork pauses; leaving the cursor over the
        // playback button no longer prevents autoplay from resuming.
        onPointerEnter={e => { if (e.pointerType === 'mouse') setHover(true); }}
        onPointerLeave={e => { if (e.pointerType === 'mouse') setHover(false); }}
        onPointerDown={e => { if (e.button === 0 && e.isPrimary) gesture.current = { x: e.clientX, y: e.clientY, id: e.pointerId }; }}
        onPointerCancel={() => { gesture.current = null; }}
        onPointerUp={e => {
          const start = gesture.current;
          gesture.current = null;
          if (!start || start.id !== e.pointerId) return;
          const dx = e.clientX - start.x, dy = e.clientY - start.y;
          if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy) * 1.25) {
            suppressClick.current = performance.now() + 350;
            go(index + (dx < 0 ? 1 : -1));
          }
        }}
        onClickCapture={e => {
          if (performance.now() < suppressClick.current) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        <div className="hobby-album-halo" aria-hidden="true" />
        <div className="hobby-album-floor" aria-hidden="true" />
        {items.map((item, i) => {
          let offset = (i - index + count) % count;
          if (offset > count / 2) offset -= count;
          const distance = Math.abs(offset);
          const selected = i === index;
          const vars = {
            '--offset': offset,
            '--scale': 1 - distance * .12,
            '--lean': `${offset * 5}deg`,
            '--turn': `${-offset * 16}deg`,
            '--lift': `${distance * 11}px`,
            zIndex: 10 - distance,
          } as CSSProperties;
          return (
            <button
              type="button"
              key={item.src}
              className="hobby-album-cover"
              style={vars}
              data-selected={selected}
              data-playing={selected && playing}
              data-distance={distance}
              aria-label={`${item.title}: ${selected ? (playing ? `${item.trait}; hide focus tile` : 'reveal focus tile') : 'select card'}`}
              aria-pressed={selected && playing}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(i)}
            >
              {(!lite || selected) && <span className="hobby-album-focus" aria-hidden="true">
                <span className="hobby-album-focus-core">
                  <em>FIELD NOTES / 0{i + 1}</em>
                  <HobbyEmblem kind={item.kind} />
                  <strong>{item.badge}</strong>
                  <small>{item.trait}</small>
                </span>
              </span>}
              <span className="hobby-album-sleeve">
                <picture>
                  {item.mobileSrc && <source media="(max-width: 600px)" srcSet={item.mobileSrc} />}
                <img src={item.src} alt={item.alt} width={640} height={640} decoding="async" loading="lazy" draggable={false} />
                </picture>
                <span className="hobby-album-edition">0{i + 1}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="hobby-album-bottom">
        <div className="hobby-album-caption" aria-live={canAutoplay ? 'off' : 'polite'}>
          <span>SELECTED INTEREST / 0{index + 1}</span>
          <strong>{active.title}</strong>
          <small>{active.subtitle}</small>
        </div>
        <div className="hobby-album-controls" role="group" aria-label="Gallery controls">
          <button type="button" aria-label="Previous hobby" onClick={() => go(index - 1)}><span aria-hidden="true">‹</span></button>
          <button type="button" className="hobby-album-play" title={`${playing ? 'Close' : 'Reveal'} ${active.title} collectible`} aria-label={playing ? 'Hide focus tile' : 'Reveal focus tile'} aria-pressed={playing} onClick={() => setPlaying(p => !p)}><HobbyControlIcon kind={active.kind} /></button>
          <button type="button" aria-label="Next hobby" onClick={() => go(index + 1)}><span aria-hidden="true">›</span></button>
          <button type="button" className="hobby-album-auto" aria-label={paused ? 'Resume autoplay' : 'Pause autoplay'} title={paused ? 'Resume autoplay' : 'Pause autoplay'} data-paused={paused} onClick={toggleAutoplay} disabled={count < 2}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              {paused ? <path d="M8 5.5 19 12 8 18.5Z" fill="currentColor" stroke="none"/> : <><path d="M9 5.5V18.5M15 5.5V18.5" strokeWidth="2.6"/></>}
            </svg>
          </button>
        </div>
        <div className="hobby-album-index" role="group" aria-label="Select a hobby">
          {items.map((item, i) => <button type="button" key={item.src} aria-label={`Select ${item.title}`} aria-current={i === index ? 'true' : undefined} onClick={() => go(i)}>0{i + 1}</button>)}
        </div>
        <p className="hobby-album-hint">Drag or swipe to browse <span>·</span> Select a card to reveal its collectible <span aria-hidden="true">·</span> <strong className="hobby-album-auto-status" data-state={autoState}>{paused ? 'Autoplay paused' : canAutoplay ? 'Autoplay on' : 'Autoplay waiting'}</strong></p>
      </div>
    </div>
  );
}
