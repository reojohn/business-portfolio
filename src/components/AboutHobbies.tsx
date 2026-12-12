import './AboutHobbies.css';

const hobbies = [
  { kind: 'cube', name: 'Rubik’s Cube', detail: 'Speed & precision', quote: 'Solve Patterns Not Just Puzzles.' },
  { kind: 'chess', name: 'Chess', detail: 'Strategy & foresight', quote: 'Think Moves Not Limits.' },
  { kind: 'sudoku', name: 'Sudoku', detail: 'Logic & patterns', quote: 'Logic Finds Order in Chaos.' },
  { kind: 'puzzles', name: 'Puzzles', detail: 'Creative problem-solving', quote: 'Pieces Create the Bigger Picture.' },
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
            <img className="about-hobby-art" src={`${import.meta.env.BASE_URL}assets/hobbies/${hobby.kind}.webp`} alt={hobby.quote} width={640} height={640} loading="eager" decoding="async" fetchPriority="low" draggable={false} />
            <span className="about-hobby-copy"><strong>{hobby.name}</strong><small>{hobby.detail}</small></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
