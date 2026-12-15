/**
 * Scroll progress shared between the DOM world (GSAP ScrollTrigger / Lenis) and
 * the 3D world (react-three-fiber's frame loop).
 *
 * The 3D scene reads this every frame instead of subscribing to React state:
 * scroll is continuous, React re-renders are not, and a mutable ref keeps the
 * render loop allocation-free.
 */
export type CoreProgress = {
  /** 0 at the top of the hero, 1 when the Core descent is complete. */
  descent: number;
  /** Raw page scroll in px, used by the scene to add depth drift. */
  scrollY: number;
};

export const coreProgress: CoreProgress = { descent: 0, scrollY: 0 };

export function setCoreProgress(descent: number, scrollY: number) {
  coreProgress.descent = descent;
  coreProgress.scrollY = scrollY;
}

/** Named depth layers the camera passes on its way into the Core. */
export const coreLayers = [
  { id: "edge", label: "Edge", detail: "Ingress, CDN, WAF, identity" },
  { id: "network", label: "Network", detail: "VNet, private links, DNS" },
  { id: "cluster", label: "Cluster", detail: "AKS, node pools, autoscaling" },
  { id: "pod", label: "Pod", detail: "Workloads, probes, HPA" },
  { id: "core", label: "Core", detail: "Observability, RCA, release confidence" },
] as const;

/** Maps descent (0..1) to the nearest layer, for labels rendered over the canvas. */
export function layerAtDescent(descent: number) {
  const t = Math.min(Math.max(descent, 0), 0.9999);
  const index = Math.floor(t * coreLayers.length);
  const local = t * coreLayers.length - index;
  return { index, local, layer: coreLayers[index] };
}
