# Work / Concave Carousel

This patch replaces only the Carousel display mode in Work. Grid, Spotlight, Cover Flow, Originals and List are unchanged. The new `WorkConcaveWall` is an independently written React/CSS 3D gallery, not the licensed React Bits component. It uses the existing project artwork, shared active index and existing project overview callback. No package installation is required for this version.

## Install this patch

Extract the ZIP into the existing project root (the folder with `package.json`), replacing the matching `src/components` files. Run `npm run dev`, go to Work, and choose Carousel. Drag horizontally, use the arrows, or tap a side cover. Clicking the centered cover opens the existing project overview. The carousel is intentionally manual, preserving the Work section's original non-autoplay behavior and avoiding a permanent animation workload.

## Official React Bits Pro option (requires your own license)

The Hobby Album edition already includes `components.json` with both `@reactbits-starter` and `@reactbits-pro` registries and `Authorization: Bearer ${REACTBITS_LICENSE_KEY}`. Keep those settings. Do not put a license key in source code, a VITE_ variable, or Git. Add your own key to `.env.local` in the project root, following https://pro.reactbits.dev/docs/installation .

This portfolio uses vanilla CSS. React Bits documents a matching CSS variant, so the recommended command is:

```
npx shadcn@latest add @reactbits-starter/concave-carousel-css
```

If you have separately configured Tailwind, the requested variant is:

```
npx shadcn@latest add @reactbits-starter/concave-carousel-tw
```

The official component was not fetched or installed in this patch because the license key is unavailable. The independent gallery is fully separate; installing the official files will not automatically switch the UI. To integrate the official variant after installation, check the generated file's export and import path, then use it in `WorkConcaveWall.tsx` in place of the custom stage. Build the items from existing project cover files (e.g. cubehero.webp, haven-home.webp, dengue-intel.webp, aegis-ai.webp, weather-checker.webp, smart-sales.webp, jurassify.webp, aeris-ai.webp) in project order. The official documentation supports `items`, `startIndex`, `onIndexChange`, `onSelect`, `aspect`, `curvature`, `reflection`, `autoplay`, `wheel`, `draggable`, and a `ref` with `goTo`, `next`, `previous`. Keep `onChange` synchronized using `onIndexChange` and the ref, and keep the existing accessible Overview button and project links. For the existing design use aspect 16/9, curvature around 0.72, a subtle reflection, transparent background, autoplay off, wheel false (preserve page scrolling). The exact import/export and final rendering must be verified once the licensed files are available.

Docs: https://pro.reactbits.dev/docs/components/concave-carousel
