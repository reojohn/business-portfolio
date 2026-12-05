import React from 'react';

type Direction = 'up-right' | 'down-right' | 'down' | 'back';
const paths: Record<Direction, string> = {
  'up-right': 'M6 18 18 6 M8 6h10v10',
  'down-right': 'M6 6l12 12 M8 18h10V8',
  'down': 'M12 4v15 M6 13l6 6 6-6',
  'back': 'M9 5 4 10l5 5 M4 10h10a5 5 0 0 1 5 5v2',
};

// SVG, not a Unicode glyph: iOS cannot substitute emoji artwork.
export default function ArrowIcon({ direction = 'up-right' }: { direction?: Direction }) {
  return <svg className="ui-arrow-icon" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ display: 'inline-block', verticalAlign: '-0.125em', flexShrink: 0 }}><path d={paths[direction]} /></svg>;
}
