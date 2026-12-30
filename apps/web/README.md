# Website

The MockMachina landing page: Next.js (App Router) and TypeScript, exported as plain static files (`output: 'export'`), so any static host can serve `out/`.

```sh
pnpm dev         # from the repo root, or here
pnpm build       # writes out/
pnpm typecheck
pnpm lint
```

## Where things are

| Path | What it is |
| --- | --- |
| `app/page.tsx` | the page, top to bottom; static sections are written here |
| `app/globals.css` | the design's stylesheet, then the styles lifted out of its inline markup |
| `components/demo/` | the interactive "pick a state" panel: routes and responses (`data.ts`), its state (`state.ts`), the app's cards (`AppCard.tsx`), the draggable stickers (`cast.ts`, art in `cast-art.ts`) and the dot field (`dots.ts`) |
| `components/features/` | the feature rows; each scene steps through a short story with `useScene` |
| `components/PageEffects.tsx` | page-wide motion: headings coming in, the scroll bar, the statement lighting up |
| `lib/motion.ts` | the spring, easing and reduced-motion helpers everything shares |
| `public/` | logo, images, client icons, fonts (Geist, OFL; see `public/fonts/OFL.txt`) |

Everything animated respects `prefers-reduced-motion`, and the demo's loops pause while they're off screen or the tab is hidden.
