import './AboutHobbies.css';

function HobbyIcon({ kind }: { kind: 'cube' | 'chess' | 'sudoku' | 'puzzles' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {kind === 'cube' && <>
        <path d="M12 2 21 7v10l-9 5-9-5V7l9-5Z M3 7l9 5 9-5 M12 12v10" />
        <path d="M6 5.33l9 5v10 M9 3.67l9 5v10 M6 8.67v10 M9 10.33v10 M3 10.33l9 5 9-5 M3 13.67l9 5 9-5 M9 10.33l9-5 M6 8.67l9-5" />
      </>}
      {kind === 'chess' && <>
        <path d="M5 21h14v-3H5z M7 18v-2c0-2 2-4 4-5l-3 1-3-2 4-5 1-3 3 2c4 0 6 3 6 7 0 3-1 5-2 7" />
        <path d="M10 7h.1 M13 4l-1 2" strokeWidth="1.8" />
      </>}
      {kind === 'sudoku' && <>
        <rect x="2.5" y="2.5" width="19" height="19" rx="1.5" />
        <path d="M8.83 2.5v19 M15.17 2.5v19 M2.5 8.83h19 M2.5 15.17h19" />
        <g fill="currentColor" stroke="none" fontFamily="Arial, sans-serif" fontSize="5" fontWeight="700" textAnchor="middle">
          <text x="5.7" y="7.5">5</text><text x="12" y="13.8">3</text><text x="18.3" y="20.1">9</text>
        </g>
      </>}
      {kind === 'puzzles' && <>
        <path d="M3 3h6v2a2.5 2.5 0 1 0 5 0V3h7v6h-2a2.5 2.5 0 1 0 0 5h2v7h-7v-2a2.5 2.5 0 1 0-5 0v2H3v-7h2a2.5 2.5 0 1 0 0-5H3V3Z" />
      </>}
    </svg>
  );
}

const hobbies = [
  { kind: 'cube', name: 'Rubik’s Cube', detail: 'Speed & precision' },
  { kind: 'chess', name: 'Chess', detail: 'Strategy & foresight' },
  { kind: 'sudoku', name: 'Sudoku', detail: 'Logic & patterns' },
  { kind: 'puzzles', name: 'Puzzles', detail: 'Creative problem-solving' },
] as const;

export default function AboutHobbies() {
  return (
    <div className="about-hobbies" role="group" aria-labelledby="about-hobbies-title">
      <div className="about-hobbies-heading">
        <div><p className="about-hobbies-kicker">BEYOND THE SCREEN</p><h3 id="about-hobbies-title" className="about-hobbies-title">Hobbies<span>.</span></h3></div>
        <span className="about-hobbies-count" aria-hidden="true">04 / INTERESTS</span>
      </div>
      <ul className="about-hobbies-list">
        {hobbies.map((hobby, i) => (
          <li key={hobby.kind} className={`hobby-${hobby.kind}`}>
            <span className="about-hobby-number" aria-hidden="true">0{i + 1}</span>
            <span className="about-hobby-icon"><HobbyIcon kind={hobby.kind} /></span>
            <span className="about-hobby-copy"><strong>{hobby.name}</strong><small>{hobby.detail}</small></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
