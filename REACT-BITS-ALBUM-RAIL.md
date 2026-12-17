# Hobbies — Album Rail integration

This ZIP contains a working, independently written React/CSS hobby gallery. It is **not** the official React Bits Pro component. The license key was absent in the editing environment, so no authenticated installation or testing of the official component took place. The original hobby artwork, copy and order are preserved. No new runtime dependencies are required for the included gallery.

## Official component (optional licensed upgrade)

1. Keep the configured `components.json` registries. They reference the environment variable `REACTBITS_LICENSE_KEY` without embedding the key. Copy `.env.example` to `.env.local` in the project root and enter your own licensed key locally. Do not commit or share it; never prefix it with `VITE_`.
2. Install project dependencies with `npm install`. React Bits requires shadcn initialization; this project has a registry configuration scaffold, not a verified complete shadcn installation. If the CLI requests initialization, follow https://pro.reactbits.dev/docs/installation and preserve/merge the existing registries and project styling.
3. This portfolio uses regular CSS, not Tailwind. The recommended official variant is:

   ```bash
   npx shadcn@latest add @reactbits-starter/album-rail-css
   ```

   The requested Tailwind variant is also available, but first configure Tailwind for Vite (and ensure its generated styles do not reset the existing portfolio):

   ```bash
   npx shadcn@latest add @reactbits-starter/album-rail-tw
   ```

   Do not install both variants into the same path. Use your existing valid license. No license key is included.
4. Check the installed module's path and export. A ready-to-adapt wrapper is provided at `scripts/OfficialHobbyAlbumRail.tsx.example`. Update its import to the actual installed path and named/default export, then replace `src/components/HobbyAlbumRail.tsx` with that wrapper. The existing `AboutHobbies.tsx` passes the four local images and captions in the documented `items` format. The wrapper uses the documented appearance, interaction and rendering options, including `wheel={false}` to leave normal page scrolling intact. The template is not compiled until you install and adopt it; it has not been tested against the licensed code.
5. Run `npm run dev`, check all four hobbies and test a narrow mobile screen. Run `npm run build` before deploying. The official component has a documented minimum height of 420px, so its mobile presentation may be taller than the included custom gallery.

Reference: https://pro.reactbits.dev/docs/components/album-rail
