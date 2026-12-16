"use client";
/**
 * Aurora: layered flowing ribbons of light over the ink field.
 *
 * Enhanced on the shared theme engine: four ribbon layers (signal, bone, deep
 * teal, and a rare amber crest) each sweep on their own phase, a soft bloom
 * follows the pointer, and the whole thing renders one static frame under
 * reduced motion instead of animating.
 */
import { useThemeCanvas, rgba, type ThemeFrame } from "@/lib/use-theme-canvas";
import { identity } from "@/lib/identity";

const SIGNAL: [number, number, number] = [56, 225, 255];
const BONE: [number, number, number] = [233, 237, 242];
const DEEP: [number, number, number] = [27, 126, 148];
const AMBER: [number, number, number] = [255, 180, 84];

interface Ribbon {
  color: [number, number, number];
  speed: number;
  amp: number;
  y: number;
  thickness: number;
  phase: number;
}

const RIBBONS: Ribbon[] = [
  { color: SIGNAL, speed: 0.32, amp: 0.16, y: 0.32, thickness: 0.22, phase: 0 },
  { color: BONE, speed: 0.5, amp: 0.12, y: 0.5, thickness: 0.15, phase: 1.7 },
  { color: DEEP, speed: 0.22, amp: 0.2, y: 0.66, thickness: 0.3, phase: 3.1 },
  { color: AMBER, speed: 0.4, amp: 0.08, y: 0.42, thickness: 0.06, phase: 4.6 },
];

function noise(x: number, y: number, t: number): number {
  const v =
    Math.sin(x * 2.0 + t * 0.4) * Math.cos(y * 1.8 + t * 0.3) +
    Math.sin(x * 1.3 - y * 0.7 + t * 0.5) * 0.6 +
    Math.sin(x * 0.5 + y * 1.1 + t * 0.2) * 0.4;
  return v / 2;
}

export function AuroraBg({ className }: { className?: string }) {
  const canvasRef = useThemeCanvas(paint, { maxDpr: 2, mobileDpr: 1.5 });

  return <canvas ref={canvasRef} className={className} style={{ position: "fixed", inset: 0, zIndex: 0 }} />;

  function paint({ ctx, width, height, time, pointer }: ThemeFrame) {
    const w = width;
    const h = height;
    const t = time * 0.6;

    ctx.fillStyle = identity.ink;
    ctx.fillRect(0, 0, w, h);

    const mx = pointer.active ? pointer.x / w : 0.5;
    const my = pointer.active ? pointer.y / h : 0.5;

    // Ribbons: each is a vertical gradient band whose center wanders with
    // layered sine noise, brighter near the pointer.
    for (const ribbon of RIBBONS) {
      const steps = 12;
      for (let i = 0; i < steps; i++) {
        const p = i / steps;
        const nx = p * 3 + mx * 0.4;
        const center = ribbon.y + Math.sin(nx * 2 + t * ribbon.speed + ribbon.phase) * ribbon.amp
          + noise(nx, ribbon.y * 2, t * ribbon.speed) * ribbon.amp * 0.8;
        const bandY = (center + my * 0.06) * h;
        const bandH = ribbon.thickness * h * (0.6 + 0.4 * Math.sin(p * Math.PI));
        const near = 1 - Math.min(1, Math.abs(bandY - my * h) / (h * 0.6));
        const alpha = (0.05 + near * 0.1) * Math.sin(p * Math.PI);

        const g = ctx.createLinearGradient(0, bandY - bandH, 0, bandY + bandH);
        g.addColorStop(0, rgba(ribbon.color, 0));
        g.addColorStop(0.5, rgba(ribbon.color, Math.max(alpha, 0)));
        g.addColorStop(1, rgba(ribbon.color, 0));
        ctx.fillStyle = g;
        ctx.fillRect((p / steps) * w, 0, w / steps + 1, h);
      }
    }

    // Pointer bloom: a warm-cool halo that only exists while the pointer is in.
    if (pointer.active) {
      const bx = pointer.x;
      const by = pointer.y;
      const bloom = ctx.createRadialGradient(bx, by, 0, bx, by, Math.max(w, h) * 0.35);
      bloom.addColorStop(0, rgba(BONE, 0.08 + pointer.speed * 0.04));
      bloom.addColorStop(0.35, rgba(SIGNAL, 0.05));
      bloom.addColorStop(1, "transparent");
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, w, h);
    }

    // Grain-free vignette keeps the corners ink.
    const vignette = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75);
    vignette.addColorStop(0, "transparent");
    vignette.addColorStop(1, rgba([4, 6, 8], 0.55));
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);
  }
}
