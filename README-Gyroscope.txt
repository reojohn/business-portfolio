V5.9.16 - Crimson Gyroscope Cursor (licensed local installer)

1. Close Start System.bat. Back up the portfolio folder or commit your current working version.
2. Extract this ZIP into the portfolio root (beside package.json).
3. Create/edit .env.local in that root. Add your own licensed key:
   REACTBITS_LICENSE_KEY=your-actual-key
   Do not share or commit this file. The installer adds ignore rules.
4. Run Setup Gyroscope Cursor.bat (or node scripts/setup-gyroscope.mjs in Git Bash).
   Internet access and a valid React Bits Pro Starter-or-higher license required.
   The installer configures both registries, installs Tailwind v4 without its global reset,
   and runs npx --yes shadcn@latest add @reactbits-starter/gyroscope-cursor-tw.
5. It imports the actual installed component, wraps App, and checks typecheck/build.
   If setup fails, original src and package/config manifests are restored. Installed
   packages may remain in node_modules; run npm install if needed and review before retrying.
6. Start System.bat. Test scrolling, Home navigation, hero reveal, all project cards,
   overview dialogs and cursor on links; also test mobile and recording mode.
   Native cursor: append ?cursor=native (or &cursor=native) to the URL and reload.

This patch contains only the installer and our integration template. No paid component
source or license key is included. The licensed download must run on your own computer.
Do not commit licensed reusable component source to a public repo. Use a private repo
for source and deploy the built website, respecting the React Bits Pro license.

Docs: https://pro.reactbits.dev/docs/installation
https://pro.reactbits.dev/docs/components/gyroscope-cursor
https://pro.reactbits.dev/license
