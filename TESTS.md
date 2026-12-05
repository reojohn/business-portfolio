# V5 verification

- TSX syntax transpilation passed using locally installed TypeScript. Not a full typecheck.
- Offline Chromium/Canvas smoke tests using a local React 16 harness (production remains React 18 and Vite 6).
- Desktop 1440×810, standard motion: portrait reveal and reverse after scrolling, Explore link, active navigation through all sections, scroll progress, entry animation, cursor-responsive artwork, all three project dialogs, close button, Escape, focus restoration, no horizontal overflow or uncaught page errors.
- Mobile 390×844, touch and reduced motion: same navigation, all three project dialogs, reveal/reverse, focus restoration, no horizontal overflow or uncaught page errors; entry motion disabled.
- Hero renderer, runtime assets, hero component and hero stylesheet byte-for-byte unchanged from V4.
- No new npm dependencies. Real Vite build, full typecheck, Windows launcher and hardware WebGL not run here; links not re-verified.
