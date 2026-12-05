# Reo Andohuyan — Developer Portfolio V5

V5 adds progressive enhancement to the approved V4 portfolio. The hero renderer, portrait, particle binary, original hero CSS, V4 content and layout, dependencies and Windows launcher remain unchanged. New features: one-time scroll entrances, active section navigation, page scroll progress, pointer-responsive project artwork and skill lighting, subtle magnetic actions and accessible native project overview dialogs. Animations honor reduced motion; mouse effects are disabled on touch and reduced-motion devices. The existing project illustrations remain concept artwork, not application screenshots.

## Apply the patch
1. Close V4 and back up the project folder.
2. Extract the V5 patch into the same folder containing `Start System.bat` and `package.json`. Keep the `src/` hierarchy and replace existing files when asked.
3. Double-click `Start System.bat`. No new npm packages or assets are required.
4. Test the portrait, scroll navigation, project overview buttons, and keyboard Escape. Optionally run `npm run build` and `npm run typecheck` in a terminal.

## Source locations
- `src/components/PortfolioMotion.tsx`: event and observer lifecycle, scroll tracking, pointer effects.
- `src/motion.css`: interaction styling, dialog design and reduced-motion overrides.
- `src/components/PortfolioSections.tsx`: project overview dialogs and navigation indicator.
- `src/App.tsx`, `src/main.tsx`: integration.

## Verification
See `TESTS.md`. Actual Vite build, full TypeScript typecheck, Windows launch and hardware WebGL require local verification. The next phase is deployment readiness and content review (real project screenshots, confirmed contact details, SEO and accessibility).
