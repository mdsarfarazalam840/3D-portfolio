# The Core — Immersive 3D Portfolio

> Cinematic 3D portfolio for Md Sarfaraz Alam, built with React, Three.js, and GSAP.
> WebGPU renderer with WebGL2 fallback. Scroll is the storytelling engine.

<!--
  Replace the banner below with your own animated GIF or MP4 loop of the hero.
  GitHub's native video autoplays inline — keep it under 15 s, muted, and looped.
  Banner dimensions: 1280 × 640 px (2× for retina). Compress with HandBrake to < 5 MB.
-->
<!-- [VIDEO BANNER]
     Replace this HTML comment with:
     <p align="center">
       <img src="docs/the-core-demo.gif" width="100%" alt="The Core — scroll-driven 3D portfolio demo" />
     </p>
-->

<p align="center">
  <strong>Stack:</strong> React · TypeScript · Vite · Three.js (WebGPU + WebGL2) · TSL · GSAP · Lenis · Framer Motion
</p>

---

## Quick Start

```bash
git clone https://github.com/mdsarfarazalam840/3D-portfolio.git
cd 3D-portfolio
npm install
npm run dev
# open http://localhost:5173
```

> First load may be slow — the Three.js vendor chunk is lazy-loaded. After that, assets are cached.

---

## What makes this different

**One signature object. One scroll. Five depth layers.**

Most 3D portfolios stack random effects: particles, stars, floating cubes, a spinning logo. This one has a single cinematic object — **The Core** — that holds the entire narrative. You don't navigate a portfolio. You descend through a stack.

```
Edge → Network → Cluster → Pod → Core
```

Scrolling rotates and descends the camera through the reliability stack: CDN, VNet, AKS, workloads, observability. Each ring in the 3D object represents a layer. The scene turns as you go deeper. Projects land as spatial moments in sequence.

**2026 rendering stack**: WebGPURenderer with TSL shaders, automatic WebGL2 fallback on unsupported browsers. Node materials run on both backends without code duplication.

---

## Features

### Signature 3D interaction — The Core

- Monolith of five machined rings around a plasma heart (noise-displaced brightness)
- Camera descent tied to scroll position (0 → 1) — scroll IS the story
- Scroll progress feeds both the 3D scene and a layer readout ("02 / Cluster") rendered as HTML over the canvas
- Layer label changes as you pass each depth threshold (Edge, Network, Cluster, Pod, Core)

### Rendering pipeline

- **WebGPURenderer** (`three/webgpu`) as the default renderer
  - TSL shaders (`three/tsl`) — same material source for both backends
  - Internal WebGL2 fallback when WebGPU is unavailable — no code change needed
- Three-tier progressive degradation:
  - **Tier 2** (desktop): full scene, dust particles, all ring segments
  - **Tier 1** (mobile / ≤4 cores): simplified geometry, no particles, capped dpr
  - **Tier 0** (no WebGL): pure CSS Core — same rings, same palette, zero WebGL

### Scroll choreography

- Lenis smooth-scroller synced with GSAP ScrollTrigger
- Section entrances: scrubbed opacity + translate, not generic fade-in-on-scroll
- Hero exit: Core canvas drifts slower than page (parallax depth), fades on release

### Performance

- 3D scene lazy-loaded: Canvas only mounts when the hero is visible (IntersectionObserver, 200 px rootMargin)
- `frameloop="never"` pauses the R3F loop when the tab is offscreen
- `IMG_5287.PNG` removed (was 1.7 MB); all geometry is generated, zero asset downloads
- Vendor chunks split: `vendor-three`, `vendor-three-webgpu` (lazy), `vendor-motion`, `vendor-gsap`, `vendor-lenis`

---

## Screenshots

Replace the paths below with your own captures after `npm run dev`.

| Desktop | Mobile |
|---------|--------|
| ![Desktop — hero scene](docs/screenshots/desktop-hero.png) | ![Mobile — hero scene](docs/screenshots/mobile-hero.png) |
| ![Desktop — impact section](docs/screenshots/desktop-impact.png) | ![Mobile — impact section](docs/screenshots/mobile-impact.png) |

---

## Project Structure

```
src/
├── lib/
│   ├── identity.ts          # Palette tokens + quality tier detection
│   └── core-progress.ts     # Scroll progress shared between DOM and 3D
├── components/
│   ├── core/
│   │   ├── CoreStage.tsx    # Capability check, lazy mount, layer readout
│   │   ├── CoreScene.tsx    # Canvas + WebGPURenderer factory
│   │   ├── CoreAssembly.tsx  # Rings, plasma heart, data dust
│   │   ├── core-materials.ts # TSL shader nodes (plasma, ring, dust, incident)
│   │   └── StaticCore.tsx   # Tier-0 CSS fallback
│   ├── ui/                   # Existing UI: aurora, particles, marquee, …
│   └── backgrounds.tsx       # Existing: 5 background modes
└── App.tsx                  # Layout, live widgets, command palette, GSAP

public/
├── IMG_5287.webp            # Portrait (optional, not used by the hero)
└── generated/live-data.json # GitHub API fallback snapshot

scripts/
└── generate-live-data.mjs   # Builds the API fallback for CI
```

---

## Live Widgets

### GitHub (push + commit)
- Fetches the two most recent pushes and commits from the GitHub REST API
- Falls back to `public/generated/live-data.json` when rate-limited
- Run `npm run generate:live-data` to refresh the fallback snapshot

### Spotify
- Uses `spotify-recently-played-readme.vercel.app/api` (image widget, no auth needed)
- Profile configured in `src/App.tsx`

---

## CI/CD

Push to `main` → GitHub Actions runs:
```
test → generate:live-data → build → deploy to GitHub Pages
```

Optional: Docker image push (secrets `DOCKERHUB_USERNAME` + `DOCKERHUB_TOKEN`).

---

## Deployment

```bash
npm run build          # dist/ output
npm run preview        # preview locally
```

Deploy `dist/` to GitHub Pages, Vercel, Netlify, or any static host.

---

## License

MIT — see [LICENSE](LICENSE).
