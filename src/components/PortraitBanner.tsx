import React from 'react';

// V2 banner geometry and gradient are intentionally unchanged.
export default function PortraitBanner() {
  return <svg id="word" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="titleGradient" x1="0" y1="0" x2="0" y2="1">
        <stop id="topColor" offset="0" stopColor="#77747a" />
        <stop id="middleColor" offset=".55" stopColor="#36333b" />
        <stop offset="1" stopColor="#111016" />
      </linearGradient>
      <radialGradient id="titleMask" cx="50%" cy="24%" r="40%" gradientTransform="translate(0 -.12) scale(1 1.5)">
        <stop offset="0" stopColor="#060606" />
        <stop offset=".55" stopColor="#444" />
        <stop offset="1" stopColor="white" />
      </radialGradient>
      <mask id="fadeCenter"><rect width="1000" height="1000" fill="url(#titleMask)" /></mask>
    </defs>
    <text id="banner" x="500" y="425" textAnchor="middle" fontFamily="Impact, Haettenschweiler, Arial Black, Liberation Sans, sans-serif" fontWeight="1000" fontSize="340" letterSpacing="-6" textLength="925" lengthAdjust="spacingAndGlyphs" fill="url(#titleGradient)" mask="url(#fadeCenter)">DEVELOPER</text>
  </svg>;
}
