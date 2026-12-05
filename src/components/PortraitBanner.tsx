import React from 'react';

// Desktop banner stays unchanged; mobile uses fixed outlines to avoid SVG text fitting bugs.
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
      <radialGradient id="mobileTitleMask" cx="50%" cy="24%" r="48%" gradientTransform="translate(0 -.12) scale(1 1.5)">
        <stop offset="0" stopColor="#999" />
        <stop offset=".55" stopColor="#ccc" />
        <stop offset="1" stopColor="white" />
      </radialGradient>
      <mask id="fadeCenterMobile"><rect width="1000" height="1000" fill="url(#mobileTitleMask)" /></mask>
    </defs>
    <text id="banner" className="banner-desktop" x="500" y="425" textAnchor="middle" fontFamily="Impact, Haettenschweiler, Arial Black, Liberation Sans, sans-serif" fontWeight="1000" fontSize="340" letterSpacing="-6" textLength="925" lengthAdjust="spacingAndGlyphs" fill="url(#titleGradient)" mask="url(#fadeCenter)">DEVELOPER</text>
    {/* Noto Sans Display Black letter outlines (SIL OFL), fitted to the mobile viewBox. */}
    <path className="banner-mobile" d="M138.26 273.06Q138.26 311.02 130.66 336.43Q123.07 361.84 109.45 374.39Q95.83 386.94 78.01 386.94H37.5V168.37H80.11Q108.92 168.37 123.59 195.31Q138.26 222.24 138.26 273.06ZM101.41 275.2Q101.41 216.12 79.93 216.12H73.12V338.57H78.01Q90.41 338.57 95.91 322.96Q101.41 307.35 101.41 275.2ZM226.1 386.94H155.37V168.37H226.1V215.82H191V250.1H223.48V297.55H191V338.88H226.1ZM348.86 168.37 311.14 386.94H268.18L230.81 168.37H272.2L284.95 279.18Q285.65 285.61 286.78 295.41Q287.92 305.2 288.88 314.85Q289.84 324.49 289.84 330.61Q290.19 324.49 290.88 315Q291.58 305.51 292.46 295.87Q293.33 286.22 294.03 279.8L307.65 168.37ZM429.01 386.94H358.29V168.37H429.01V215.82H393.91V250.1H426.39V297.55H393.91V338.88H429.01ZM445.25 386.94V168.37H480.88V339.18H524.54V386.94ZM651.66 277.35Q651.66 311.33 645.9 336.58Q640.14 361.84 627.48 375.92Q614.82 390 594.04 390Q574.13 390 561.38 375.92Q548.63 361.84 542.52 336.43Q536.41 311.02 536.41 277.04Q536.41 243.06 542.52 217.81Q548.63 192.55 561.38 178.78Q574.13 165 594.21 165Q614.82 165 627.48 178.93Q640.14 192.86 645.9 218.11Q651.66 243.37 651.66 277.35ZM573.78 277.35Q573.78 307.04 578.41 323.88Q583.04 340.71 594.04 340.71Q605.39 340.71 609.84 323.88Q614.29 307.04 614.29 277.35Q614.29 247.65 609.93 230.51Q605.56 213.37 594.21 213.37Q582.86 213.37 578.32 230.51Q573.78 247.65 573.78 277.35ZM711.39 168.37Q733.56 168.37 745 186.43Q756.44 204.49 756.44 237.86Q756.44 257.76 752.34 275.2Q748.23 292.65 738.63 303.52Q729.02 314.39 712.61 314.39H704.75V386.94H669.13V168.37ZM711.21 216.12H704.75V266.33H709.81Q713.66 266.33 717.41 260.36Q721.17 254.39 721.17 239.39Q721.17 228.98 718.72 222.55Q716.28 216.12 711.21 216.12ZM842.01 386.94H771.28V168.37H842.01V215.82H806.91V250.1H839.39V297.55H806.91V338.88H842.01ZM899.11 168.37Q947.31 168.37 947.31 232.96Q947.31 272.76 928.62 291.73L962.5 386.94H921.99L898.94 307.35H893.87V386.94H858.25V168.37ZM899.28 213.06H893.87V262.96H898.59Q901.56 262.96 904.52 260.36Q907.49 257.76 909.5 251.79Q911.51 245.82 911.51 235.71Q911.51 225 908.71 219.03Q905.92 213.06 899.28 213.06Z" fill="url(#titleGradient)" mask="url(#fadeCenterMobile)" display="none" />
  </svg>;
}
