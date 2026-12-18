import HobbyAlbumRail from './HobbyAlbumRail';
import './AboutHobbies.css';

const hobbies = [
  { kind: 'cube', name: 'Rubik’s Cube', detail: 'Speed & precision', quote: 'Solve Patterns Not Just Puzzles.', badge: '3×3', trait: 'Pattern fluency' },
  { kind: 'chess', name: 'Chess', detail: 'Strategy & foresight', quote: 'Think Moves Not Limits.', badge: '♞', trait: 'Strategic thinking' },
  { kind: 'sudoku', name: 'Sudoku', detail: 'Logic & patterns', quote: 'Logic Finds Order in Chaos.', badge: '9×9', trait: 'Structured logic' },
  { kind: 'puzzles', name: 'Puzzles', detail: 'Creative problem-solving', quote: 'Pieces Create the Bigger Picture.', badge: 'FIT', trait: 'Big-picture solving' },
] as const;

const items = hobbies.map(hobby => ({
  src: `${import.meta.env.BASE_URL}assets/hobbies/${hobby.kind}.webp`,
  mobileSrc: `${import.meta.env.BASE_URL}assets/hobbies/mobile/${hobby.kind}.webp`,
  alt: hobby.quote,
  title: hobby.name,
  subtitle: hobby.detail,
  kind: hobby.kind,
  badge: hobby.badge,
  trait: hobby.trait,
}));

export default function AboutHobbies() {
  return (
    <div className="about-hobbies" role="group" aria-labelledby="about-hobbies-title">
      <div className="about-hobbies-heading">
        <div><p className="about-hobbies-kicker">BEYOND THE SCREEN</p><h3 id="about-hobbies-title" className="about-hobbies-title">Hobbies<span>.</span></h3></div>
        <span className="about-hobbies-count" aria-hidden="true">04 / INTERESTS</span>
      </div>
      <HobbyAlbumRail items={items} />
    </div>
  );
}
