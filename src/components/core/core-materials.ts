/**
 * TSL shader nodes for the Core.
 *
 * Written with Three.js node materials (TSL) so the same material source runs on
 * the WebGPU renderer, and falls back to WebGL2 through WebGPURenderer's own
 * backend fallback. `time` is driven by the renderer, so there is no manual
 * uniform plumbing.
 */
import {
  color,
  dot,
  float,
  mix,
  mx_fractal_noise_float,
  mx_worley_noise_float,
  normalView,
  oneMinus,
  positionLocal,
  positionViewDirection,
  pow,
  sin,
  smoothstep,
  time,
  vec3,
} from "three/tsl";

const SIGNAL = vec3(0.22, 0.88, 1.0);
const BONE = vec3(0.91, 0.93, 0.95);
const INCIDENT = vec3(1.0, 0.71, 0.33);
const DEEP = vec3(0.024, 0.13, 0.17);

/**
 * Plasma core: noise-displaced brightness with an incandescent rim.
 * Reads as a star, not a sphere: the center is hot and the edge burns.
 */
export function plasmaCoreNode(intensity = 1) {
  const fresnel = pow(oneMinus(dot(normalView, positionViewDirection)), 2.2);
  const noise = mx_fractal_noise_float(positionLocal.mul(1.6).add(time.mul(0.12)));
  const veins = mx_worley_noise_float(positionLocal.mul(3.1).add(vec3(0, time.mul(0.2), 0)));
  const heat = smoothstep(0.2, 0.9, noise.mul(0.5).add(0.5)).mul(0.55);
  const filament = smoothstep(0.55, 0.0, veins).mul(0.35);

  const base = mix(DEEP, SIGNAL, fresnel.mul(0.85).add(heat).add(filament));
  const rim = mix(base, BONE, pow(fresnel, 4).mul(0.9));

  return rim.mul(float(intensity));
}

/**
 * Ring metal: dark steel with a cyan fresnel edge, plus a slow energy pulse
 * travelling around the circumference.
 */
export function ringNode(accent = 0.9) {
  const fresnel = pow(oneMinus(dot(normalView, positionViewDirection)), 3.0);
  const pulse = sin(positionLocal.x.mul(2.4).add(time.mul(1.1))).mul(0.5).add(0.5);
  const edge = fresnel.mul(0.8).add(pulse.mul(0.12));

  return mix(vec3(0.012, 0.016, 0.02), SIGNAL.mul(float(accent)), edge);
}

/**
 * Incident ring: the one amber moment in the whole experience.
 */
export function incidentRingNode() {
  const fresnel = pow(oneMinus(dot(normalView, positionViewDirection)), 3.0);
  const alarm = sin(time.mul(2.2)).mul(0.5).add(0.5);
  return mix(vec3(0.02, 0.014, 0.01), INCIDENT, fresnel.mul(0.7).add(alarm.mul(0.12)));
}

/**
 * Data dust: tiny points that brighten near the camera and fade with distance.
 */
export function dustNode() {
  const flicker = sin(time.mul(2.0).add(positionLocal.x.mul(7.0))).mul(0.5).add(0.5);
  return mix(SIGNAL, BONE, flicker.mul(0.6)).mul(flicker.mul(0.5).add(0.5));
}

export const identityColors = { SIGNAL, BONE, INCIDENT, DEEP };
