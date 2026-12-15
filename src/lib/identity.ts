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
  if (small || cores <= 4 || memory <= 4) return 1;
  return 2;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
