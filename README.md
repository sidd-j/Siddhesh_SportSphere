# Siddhesh Jadhav / Portfolio

Personal portfolio built with **Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion · Lucide**.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

## Edit content

All copy lives in two files. You shouldn't need to touch components to update the site.

| File | What it holds |
| --- | --- |
| `src/content/site.ts` | Name, tagline, intro, cycling roles, email, GitHub, LinkedIn, résumé files, nav |
| `src/content/portfolio.ts` | Skills, experience, projects, services (shown under Capabilities) |

**Project links.** Each project has optional `github` and `demo` fields. When both are empty the details dialog offers a walkthrough instead of a fake link. Add a URL and the buttons appear.

**Images.** Project images are statically imported from `src/assets/projects/`, so `next/image` sizes them,
serves AVIF/WebP, adds blur placeholders and lazy-loads them.
SportsSphere and YOLOv8 have no screenshots yet, so they use custom SVG visuals (`src/components/ui/ProjectVisual.tsx`).
Swap in real screenshots by changing `visual` to `{ kind: "screens", image, alt }`.

**The city is the navigation.** The SportsSphere city (`public/models/city.glb`) fills the screen and the
page does not scroll. Each section lives in one building, which carries a billboard with its name
(`CityWorld.tsx`, `CityWorldCanvas.tsx`). Clicking a building, a billboard, a top-bar link or an item in the home list
sets the URL hash (`#about`, `#experience`, `#projects`, `#skills`, `#contact`). The camera then flies to that building
and the section opens on a panel: beside the building on desktop, as a bottom sheet on phones. `#home`, Esc or
[Back to city] returns to the overview. The buildings, billboard positions and camera framing are in
`src/components/three/zones.ts`. Without WebGL the poster image is shown and the panels still open from the links.

**Atmosphere and particles** (`CityAtmosphere.tsx`). The block floats in space, with a thin cyan arc behind
it. The background is the "artificial planet close" HDR, edited and graded into `public/env/space-8k.webp` (4k on
phones; the 79 MB source is not in the repo). In the edit the planet is shrunk to a small disc up and to the right of
the city and the sky it covered is filled with star field, so `SPACE_ROTATION` should stay as it is unless the image is
rebuilt; `SPACE_INTENSITY` sets its brightness. A navy gradient shows until it loads. The ground and roads are a planar mirror (desktop only) that reflects only bright
things: lit windows, lamps and the cyan rim. The 1k HDR "Rogland Clear Night" from
[Poly Haven](https://polyhaven.com/a/rogland_clear_night) (CC0) in `public/env/` is not shown; it gives glossy surfaces
something to catch. Ice motes drift through the scene, and sparks rise up the walls of the hovered or open building.
Both move on the GPU, so the canvas draws every frame. With reduced motion turned on they hold still, and the canvas
draws only while the camera moves.

**City colours** (`cityLook.ts`). Overrides by Blender material name: black ground, glossy dark roads, green planting,
the cyan rim light. `TOWERS` gives each building its own facade tint and window glow (amber, cyan, lime, gold), keyed
by its node name in the model.

**SportsSphere 3D city.** A project can have a `scene` (see `ProjectScene` in `portfolio.ts`). Its dialog then shows a still image
with an "Explore in 3D" button, and three.js plus `public/models/city.glb` load only on click. Screens under 768px keep the still. The scene unmounts when the dialog closes
(`CityStage.tsx`, `CityCanvas.tsx`). Check the Buildify licence and those of its bundled models before deploying it.

**Updating the city model.** Export from Blender as glTF binary into `model-src/` (git-ignored: the export is over
1 GB, mostly 1.6M-triangle rose trees and Buildify window trim). Then build the web copy, about 13 MB and 1.8M
triangles:

```bash
# once, in any scratch folder
npm i @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 meshoptimizer sharp
node model-src/optimize.mjs model-src/WebsecenBuilding.glb public/models/city.glb 0.01
```

The script clusters the vegetation and traffic-light spheres, simplifies the rest (the last argument is the allowed
error relative to each mesh's size: lower keeps more detail and makes a bigger file), drops spare kit parts lying off
the city's base, removes the Blender-only traffic-light animations, converts textures to WebP and compresses with
Meshopt. Untextured trim is stored without normals; three.js then shades it flat. If buildings move, update the boxes
in `zones.ts`.

**Glow.** Emissive materials (lit windows, LEDs, the base's rim light) are capped at an intensity of 3 on load
(`EMISSIVE_CAP` in `CityWorldCanvas.tsx`; Blender values go up to 118). A bloom pass (`Glow` in `CityAtmosphere.tsx`)
picks up anything brighter than `BLOOM_THRESHOLD`, which ordinary lit walls never reach, and softens when a building is
open.

**Résumés.** PDFs are in `public/resume/`. The "Resume" menu in the top right offers all three.

## Contact form

The form validates with the shared zod schema (`src/lib/contact.ts`) and opens a pre-filled email message using the
visitor's default mail application. This keeps the portfolio fully static and compatible with GitHub Pages.

For server-side delivery through Resend, restore an API route and deploy the project to a server-capable host such as
Vercel instead of GitHub Pages.

## SEO and metadata

- Metadata, Open Graph and Twitter cards are in `src/app/layout.tsx`. The OG image is generated by `src/app/opengraph-image.tsx`.
- `sitemap.xml`, `robots.txt` and `Person` JSON-LD are included.
- Set `NEXT_PUBLIC_SITE_URL` to your production domain. On Vercel it falls back to the project's production URL.

## GitHub Pages

The repository includes `.github/workflows/deploy.yml`, which builds a static export and deploys it to GitHub Pages.
The intended custom domain is `https://siddhesh.mysportsphere.com`.

## Structure

```
src/
  app/                 layout, page, OG image, sitemap, robots, 404, icon
  content/             site.ts, portfolio.ts  ← edit these
  components/
    layout/            Hud (building links, open building, camera label, clock), Loader, MotionProvider
    three/             zones.ts (buildings, billboards, camera), CityWorld + CityWorldCanvas (the site),
                       CityAtmosphere (HDRI sky, motes, building sparks),
                       CityStage + CityCanvas (3D view in the project dialog), support helpers
    sections/          Hero (home intro), About, Experience, Projects, Skills (with services), Contact: panel bodies
    ui/                Scramble (decoding text), RoleTicker,
                       ResumeMenu, ProjectVisual, ProjectDialog, ContactForm, CopyEmail, icons
  lib/                 contact schema, useZone (hash state), button styles, cn
```

## Accessibility and performance notes

- Hero text and the loader use CSS animations, and the 3D scene is code-split and loads after first paint, so the largest text paints without waiting for JavaScript. The loader shows once per session.
- `prefers-reduced-motion` disables the loader, text scrambling, word-by-word reveals, camera easing and pointer parallax.
- Keyboard support: skip link, visible focus rings, Esc to close menus, and a native `<dialog>` for project details (focus trap and inert background).
- Scrambled text is `aria-hidden`; screen readers get the plain text. The project hover preview only runs with a mouse.
