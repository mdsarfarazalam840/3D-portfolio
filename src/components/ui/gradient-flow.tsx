"use client";
/**
 * Gradient Flow: a slow liquid field of signal light. The pointer carries a
 * cyan core with a deep teal body that dissolves to ink, and the amber
 * incident accent is spent only on rare noise crests.
 *
 * Enhanced on the shared theme engine: two orbiting light sources instead of
 * one static pointer glow, a faint contour banding pass that gives the field
 * structure, and the pointer bloom now tracks movement speed.
 */
import { useThemeCanvas, rgba, type ThemeFrame } from "@/lib/use-theme-canvas";

const INK: [number, number, number] = [5, 6, 8];
const INK_RAISED: [number, number, number] = [10, 12, 16];
const SIGNAL: [number, number, number] = [56, 225, 255];
const SIGNAL_DIM: [number, number, number] = [27, 126, 148];
const SIGNAL_DEEP: [number, number, number] = [6, 34, 43];
const BONE: [number, number, number] = [233, 237, 242];
const AMBER: [number, number, number] = [255, 180, 84];

function noise(x: number, y: number, t: number): number {
  const n =
    Math.sin(x * 1.2 + y * 0.8 + t * 0.3) * Math.cos(y * 1.1 - x * 0.7 + t * 0.4) +
    Math.sin(x * 0.6 - y * 0.9 + t * 0.5) * 0.5 +
    Math.cos(x * 0.4 + y * 0.3 + t * 0.2) * 0.3;
  return n / 1.8;
}

export function GradientFlow({ className }: { className?: string }) {
  const canvasRef = useThemeCanvas(paint, { maxDpr: 2, mobileDpr: 1.5 });

  return <canvas ref={canvasRef} className={className} style={{ position: "fixed", inset: 0, zIndex: 0 }} />;

  function paint({ ctx, width, height, time, pointer }: ThemeFrame) {
    const w = width;
    const h = height;
    const t = time * 0.9;

    ctx.fillStyle = rgba(INK, 1);
    ctx.fillRect(0, 0, w, h);

    const mx = pointer.active ? pointer.x / w : 0.5;
    const my = pointer.active ? pointer.y / h : 0.5;
    const speed = pointer.speed;

    // Two orbiting sources: the pointer plus a slow companion.
    const sources = [
      { x: w * mx, y: h * my, radius: Math.max(w, h) * (0.9 + speed * 0.1), weight: 1 },
      {
        x: w * (0.5 + Math.cos(t * 0.21) * 0.3),
        y: h * (0.5 + Math.sin(t * 0.17) * 0.3),
        radius: Math.max(w, h) * 0.7,
        weight: 0.45,
      },
    ];

    for (const s of sources) {
      const n1 = noise(s.x / w, s.y / h, t);
      const n2 = noise(s.x / w + 0.3, s.y / h + 0.3, t + 1);

      const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.radius);
      grad.addColorStop(0, rgba(SIGNAL, (0.08 + Math.max(0, n1) * 0.1) * s.weight));
      grad.addColorStop(0.18, rgba(SIGNAL_DIM, (0.24 + n1 * 0.08) * s.weight));
      grad.addColorStop(0.45, rgba(SIGNAL_DEEP, (0.45 + n2 * 0.1) * s.weight));
      grad.addColorStop(0.75, rgba(INK_RAISED, 0.3 * s.weight));
      grad.addColorStop(1, rgba(INK, 0));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Contour bands: thin iso-lines of the noise field give the gradient structure.
    ctx.lineWidth = 1;
    for (let k = 0; k < 7; k++) {
      const level = k / 7;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const n = noise(x / w, level, t) * 0.5 + level;
        const y = n * h;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = rgba(SIGNAL, 0.035 + level * 0.02);
      ctx.stroke();
    }

    // Amber incident accent, spent only on rare crests.
    const n3 = noise(mx + 0.4, my - 0.2, t + 2);
    const flare = Math.max(0, n3 - 0.4);
    if (flare > 0) {
      const fx = w * mx + w * 0.12;
      const fy = h * my - h * 0.1;
      const fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, Math.max(w, h) * 0.35);
      fg.addColorStop(0, rgba(AMBER, 0.06 * flare));
      fg.addColorStop(1, rgba(AMBER, 0));
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, w, h);
    }

    // Bone vignette keeps the center from going flat.
    const grain = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.6);
    grain.addColorStop(0, rgba(BONE, 0.03));
    grain.addColorStop(1, "transparent");
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, w, h);

    }
}
