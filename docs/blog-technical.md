# How I built a scroll-driven 3D portfolio with Three.js, WebGPU, and GSAP

*A technical walkthrough of the Core: one 3D object, five depth layers, and scroll as the storytelling engine.*

Most 3D portfolios are a pile of effects: particles here, a spinning cube there, a floating avatar because every template has one. They look impressive for three seconds and then feel like a demo. I wanted something that felt like a film prop you interact with, where the whole page is one continuous spatial idea.

The result is **The Core**: a single monumental object made of five machined rings around a plasma heart. Scrolling doesn't just trigger animations, it descends a camera through the layers of a real reliability stack, Edge, Network, Cluster, Pod, Core. Each ring is a layer. The portfolio's sections are moments in that descent.

## The metaphor comes first

The stack isn't decoration. As an SRE, that's literally how I see systems: traffic enters at the edge, crosses the network, lands on a cluster, runs in pods, and the truth lives in observability at the core. So the 3D object is that mental model, made physical. A visitor scrolls through the same path an incident takes.

That choice also solves the "what do I put in 3D" problem. The object isn't random geometry; every ring means something. When a ring is amber, that's the incident layer. When you're at the Core, you're in the observability layer.

## Scroll as a continuous value, not a trigger

The usual pattern is `ScrollTrigger` → play a timeline → done. That's great for entrance animations, but it makes the 3D scene a passenger. Instead, I compute a single continuous value, `descent`, from 0 at the top of the hero to 1 when the descent runway ends:

```ts
const rect = target.getBoundingClientRect();
const total = Math.max(rect.height - window.innerHeight, 1);
const descent = Math.min(Math.max(-rect.top / total, 0), 1);
```

That value lives in a tiny module-level store (`core-progress.ts`) which the 3D scene reads every frame:

```ts
root.current.rotation.y = elapsed * 0.06 + pointer.x * 0.25 + descent * Math.PI * 0.6;
root.current.position.z = descent * 2.6;
root.current.scale.setScalar(1 - descent * 0.18);
```

Why a mutable module store instead of React state? Scroll fires dozens of times per second. React re-renders would thrash the scene graph. The 3D loop already runs every frame, so it just reads the latest value. The DOM side (the "02 / Cluster" readout) updates through the same rAF-throttled listener.

The layout that makes this work is a sticky stage:

```css
.core-scene-shell { height: 240vh; }     /* the runway */
.core-sticky      { position: sticky; top: 0; height: 100vh; }
```

The extra height is scroll distance, the sticky panel stays pinned while `descent` climbs. One subtle gotcha: an ancestor with `overflow: hidden` creates a scroll container and silently breaks `sticky`. Switching `.portfolio-shell` to `overflow-x: clip` fixed that.

## WebGPU with a WebGL2 fallback, one codebase

This is the part people ask about. Three.js in 2026 ships two builds: the classic WebGL renderer and `WebGPURenderer`. The trick is that **`WebGPURenderer` has a WebGL2 backend built in**. You don't write two renderers; you construct one:

```ts
import { WebGPURenderer } from "three/webgpu";

const renderer = new WebGPURenderer({ canvas, antialias: true });
await renderer.init();
```

If `navigator.gpu` exists it uses WebGPU; otherwise it falls back to WebGL2 internally (you'll see one console warning). Same scene, same materials.

The materials are the WebGPU payoff. Instead of GLSL strings, I use **TSL** (Three Shading Language), node-based shaders that compile to WGSL on WebGPU and GLSL on WebGL:

```ts
import { mix, mx_worley_noise_float, normalView, positionViewDirection, pow, time, vec3 } from "three/tsl";

const fresnel = pow(oneMinus(dot(normalView, positionViewDirection)), 2.2);
const veins = mx_worley_noise_float(positionLocal.mul(3.1).add(vec3(0, time.mul(0.2), 0)));
const plasma = mix(DEEP, SIGNAL, fresnel.mul(0.85).add(veins));
```

`time` is a node the renderer updates for you, no manual uniform plumbing. The plasma heart, the ring fresnel edge, and the amber incident ring are all TSL functions in `core-materials.ts`.

One integration detail: R3F's frame loop calls `renderer.render()` immediately, but `WebGPURenderer` throws until `init()` resolves. So the `gl` prop is a factory that awaits it:

```ts
gl={async (props) => {
  const renderer = new WebGPURenderer({ canvas: props.canvas });
  await renderer.init();
  return renderer;
}}
```

## Progressive degradation

Not everyone has a discrete GPU, and phones throttle hard. So the scene has three tiers, decided once at mount (`identity.ts`):

- **Tier 2**, desktop: full geometry, 420 dust particles, dpr up to 1.8
- **Tier 1**, mobile or ≤4 cores or reduced motion: fewer ring segments, no dust, dpr 1.25
- **Tier 0**, no WebGL at all: a pure CSS Core, same rings and palette, zero WebGL

The CSS fallback matters more than it sounds. A blank black box reads as "broken"; matching rings read as "designed." On top of that, the Canvas only mounts while the hero is visible (IntersectionObserver), and `frameloop="never"` stops the loop when the tab is hidden.

## GSAP for the choreography on top

The 3D handles the object; GSAP handles the page around it, with Lenis as the smooth scroller feeding `ScrollTrigger`:

```ts
lenis.on("scroll", ScrollTrigger.update);
```

The hero exit is one scrubbed tween: the Core drifts, shrinks, and fades as the runway releases, so the handoff to the next section feels like leaving a room rather than cutting to a slide.

## What I'd tell someone building this

Pick one object and commit. The temptation is to add a second scene, a particle field, a logo, and you end up with noise. Restraint is what makes the Core read as a prop.

Keep the palette locked. I removed an hour-of-the-day theme that shifted the whole scene between cyan, orange, and purple. A single identity (near-black, signal cyan, one amber accent) makes every screenshot consistent and every moment feel intentional.

And treat scroll as a value, not an event. Once `descent` is a number, everything else, camera, rotation, labels, DOM readouts, becomes a function of it, and the whole experience stays in sync for free.

---

*Live demo: [your URL] · Source: [github.com/mdsarfarazalam840/3D-portfolio](https://github.com/mdsarfarazalam840/3D-portfolio)*
