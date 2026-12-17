/**
 * One locked identity for the whole site.
 *
 * Award-jury and screenshot consistency beats novelty: the Core is always the
 * same cyan signal, whichever time of day someone visits. The amber "incident"
 * accent is spent exactly once, in the reliability layer of the Core descent.
 */
export const identity = {
  ink: "#050608",
  inkRaised: "#0A0C10",
  bone: "#E9EDF2",
  signal: "#38E1FF",
  signalDim: "#1B7E94",
  signalDeep: "#06222B",
  incident: "#FFB454",
} as const;

/**
 * Quality tiers for everything 3D.
 *   0 - no WebGL or a very small device: static CSS art only
 *   1 - mobile / low-power: simplified scene, capped dpr
 *   2 - desktop: full scene
 */
export type QualityTier = 0 | 1 | 2;

export function detectQualityTier(): QualityTier {
  if (typeof window === "undefined") return 0;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = window.matchMedia("(max-width: 768px)").matches;
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;

  // Probe WebGL once; anything without it gets the CSS fallback.
  let hasWebGL = false;
  try {
    const canvas = document.createElement("canvas");
    hasWebGL = Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    hasWebGL = false;
  }
  if (!hasWebGL) return 0;

  if (reduced) return 1;
  if (small || cores <= 2 || memory <= 2) return 1;
  return 2;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Reactive quality tier: re-detects whenever the viewport crosses the mobile
 * breakpoint or the window is resized. A one-shot detection at mount leaves
 * the page locked into whatever the first measurement said, which is exactly
 * how a desktop page ends up rendering the mobile tier until the user drags
 * the window.
 */
export function subscribeQualityTier(onChange: (tier: QualityTier) => void): () => void {
  if (typeof window === "undefined") return () => {};

  const update = () => onChange(detectQualityTier());
  update();

  const queries = [
    window.matchMedia("(max-width: 768px)"),
    window.matchMedia("(prefers-reduced-motion: reduce)"),
  ];
  queries.forEach((mq) => mq.addEventListener("change", update));
  window.addEventListener("resize", update);

  return () => {
    queries.forEach((mq) => mq.removeEventListener("change", update));
    window.removeEventListener("resize", update);
  };
}
