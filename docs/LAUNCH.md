# Launch Kit

Everything needed to take this repo from "nice portfolio" to a trending one.
Fill in the placeholders, record the assets, then work the checklist top to bottom.

---

## 1. Repository metadata

### Topics (15–20)

Paste in Settings → Topics. Order matters only for display; count matters for search.

```
threejs
webgl
webgpu
react-three-fiber
typescript
vite
gsap
scrolltrigger
lenis
3d-portfolio
creative-developer
creative-coding
shader
tsl
glsl
awwwards
interactive-design
portfolio-website
motion-design
frontend
```

### Description (350 characters)

> Scroll-driven 3D portfolio: descend through the reliability stack (Edge → Network → Cluster → Pod → Core) in WebGPU with TSL shaders and a WebGL2 fallback. Built with React, Three.js, GSAP, Lenis. Award-worthy 3D, 60fps, and progressive degradation from full scene to pure CSS.

Count: 291 characters. Trim or extend to taste, keep the searchable keywords (`3D portfolio`, `WebGPU`, `Three.js`, `React`, `GSAP`, `scroll-driven`) in the first 160 characters where GitHub truncates.

### Repo name

Prefer `immersive-3d-portfolio` (or `the-core-portfolio`) over the generic `3D-portfolio`:
- GitHub repo names are part of the URL, and URLs get shared
- Include the primary keyword (`3d-portfolio`) so the URL itself is searchable

Rename: Settings → General → Repository name → GitHub redirects the old URL.

### Social preview

Settings → Social preview → upload a 1280 × 640 image of the hero (the Core on a dark background, title text in the bottom-left). This is what shows when the repo is shared on X, Discord, Slack, and LinkedIn. It is often the only thing people see before deciding to click.

---

## 2. Launch assets to record

### A. Hero loop (the non-negotiable one)

- 12–15 s screen recording of the hero, scrolling through at least two depth layers so the descent is visible
- 1280 × 720 or 1920 × 1080, 30 fps, no cursor on screen (hide it or record over the canvas only)
- Export GIF ≤ 8 MB for the README banner; MP4 for social posts
- Suggested tools: OBS or ScreenToGif for capture, HandBrake for compression

### B. Screenshots (3–5)

1. Desktop hero — full Core visible with the layer readout
2. Desktop mid-descent (Cluster layer) — proving the scroll storytelling
3. Mobile hero — showing the responsive layout
4. Impact section
5. Command palette open (shows the interaction depth beyond the hero)

Save to `docs/screenshots/` with the filenames referenced in the README.

### C. Technical blog post draft

See `docs/blog-technical.md` for a full draft:
*"How I built a scroll-driven 3D portfolio with Three.js, WebGPU, and GSAP"*

Publish on Dev.to and link it from the README.

---

## 3. Distribution checklist

Work in this order: one post per day beats five in one hour.

### Day 0 — repo is ready

- [ ] README updated with banner GIF, badges, screenshots
- [ ] Topics set (20), description written, social preview uploaded
- [ ] Live demo link works (GitHub Pages URL in the README header)
- [ ] Pin the repo on your GitHub profile
- [ ] Tag `v1.0.0` and write a release note describing the Core

### Day 1 — developer communities

**r/webdev** (2.3M members)
- Title: *I built a 3D portfolio where scrolling descends through "the stack" (Edge → Network → Cluster → Pod → Core) using Three.js + WebGPU*
- Angle: the metaphor, not the tech list. Include the GIF directly in the post.
- Best time: weekday morning US Eastern

**r/threejs** (60K members)
- Title: *WebGPU + TSL in a scroll-driven portfolio: one object, five depth layers, WebGL2 fallback*
- Angle: technical. Explain the TSL materials and the tier system. This subreddit rewards depth.

**r/webgpu** (if active)
- Title: *Shipping WebGPU with a graceful WebGL2 fallback in a React portfolio*

### Day 2 — written

**Dev.to**
- Post the technical blog draft (`docs/blog-technical.md`)
- Tags: `threejs`, `webgpu`, `react`, `javascript`
- Include the hero GIF at the top and a live-demo link at the bottom

**Hashnode / Medium** (cross-post with a canonical link back to Dev.to)

### Day 3–4 — social

**X/Twitter**
- Post the 15 s MP4 (video posts get ~10× the reach of link posts)
- Text: *Built a 3D portfolio where scroll descends through a system: Edge → Network → Cluster → Pod → Core. WebGPU with TSL shaders, WebGL2 fallback, pure CSS on low-end devices. Made with @threejs @reactjs @greensock*
- Hashtags: `#threejs #webgpu #buildinpublic #creativecoding` (2–3 max; more looks spammy)
- Tag `@threejs_org`, `@greensock`, `@reactjs` only if the content genuinely deserves the mention

**LinkedIn**
- Angle: reliability engineer who builds interfaces on the side. The SRE metaphor is the story here.
- Post the GIF + one paragraph on why the stack metaphor fits your day job.

**Bluesky** (the creative-dev crowd moved here) and **Mastodon** (`#threejs #webgl`)

### Day 5+ — showcases

- **Awwwards**: submit at awwwards.com → Submit a site. Needs a live URL and a description of the concept. Honorable Mention is a realistic first target.
- **FWA**: thefwa.com → Submit. They favor interaction over visual polish.
- **CSS Design Awards**, **Codrops** (submit for their showcase roundups)
- **Three.js Resources** weekly newsletter and the `awesome-threejs` list (PR)
- **Product Hunt** (optional; better for tools than portfolios)

---

## 4. Post titles by platform

| Platform | Title |
|----------|-------|
| r/webdev | I built a 3D portfolio where scrolling descends through the stack |
| r/threejs | WebGPU + TSL in a scroll-driven portfolio: one object, five layers |
| Dev.to | How I built a scroll-driven 3D portfolio with Three.js, WebGPU, and GSAP |
| X | one object. five layers. scroll is the story. |
| LinkedIn | What an SRE portfolio looks like when it's built like an SRE system |

---

## 5. Hashtags

- Three.js: `#threejs #webgl #webgpu #creativecoding`
- Build-in-public: `#buildinpublic #opensource`
- Design: `#3ddesign #motiondesign #portfolio`
- Keep to 2–4 per post. GitHub search ignores hashtags; they are for social reach only.
