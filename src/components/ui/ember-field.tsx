"use client";
/**
 * Ember Field: slow embers drifting upward on the ink field, each with a heat
 * halo. The locked palette holds: most embers are signal cyan, a rare few
 * burn the single amber incident accent, and the pointer leaves a warm wake.
 */
import { useRef } from "react";
import { useThemeCanvas, rgba, type ThemeFrame } from "@/lib/use-theme-canvas";
import { identity } from "@/lib/identity";

const SIGNAL = [56, 225, 255] as [number, number, number];
const BONE = [233, 237, 242] as [number, number, number];
const AMBER = [255, 180, 84] as [number, number, number];

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  drift: number;
  kind: "signal" | "bone" | "incident";
}

function spawn(count: number, width: number, height: number): Ember[] {
  return Array.from({ length: count }, () => {
    const roll = Math.random();
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 6,
      vy: -(4 + Math.random() * 10),
      size: 0.8 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
      drift: 8 + Math.random() * 26,
      kind: roll < 0.8 ? "signal" : roll < 0.97 ? "bone" : "incident",
    };
  });
}

const COUNT = 110;

export function EmberField({ className }: { className?: string }) {
  // Track the size the field was spawned for so a resize respawns it.
  const embersRef = useRef<{ width: number; height: number; items: Ember[] }>({ width: 0, height: 0, items: [] });

  const canvasRef = useThemeCanvas(paint, { maxDpr: 2, mobileDpr: 1.5 });

  return <canvas ref={canvasRef} className={className} style={{ position: "fixed", inset: 0, zIndex: 0 }} />;

  function paint({ ctx, width, height, time, delta, pointer }: ThemeFrame) {
    const w = width;
    const h = height;
    ctx.fillStyle = identity.ink;
    ctx.fillRect(0, 0, w, h);

    if (embersRef.current.width !== w || embersRef.current.height !== h) {
      embersRef.current = { width: w, height: h, items: spawn(COUNT, w, h) };
    }

    const px = pointer.active ? pointer.x : w / 2;
    const py = pointer.active ? pointer.y : h * 0.8;
    const wake = ctx.createRadialGradient(px, py, 0, px, py, Math.max(w, h) * 0.35);
    wake.addColorStop(0, rgba(AMBER, pointer.active ? 0.05 + pointer.speed * 0.03 : 0.03));
    wake.addColorStop(1, "transparent");
    ctx.fillStyle = wake;
    ctx.fillRect(0, 0, w, h);

    for (const e of embersRef.current.items) {
      e.x += (e.vx + Math.sin(time * 0.8 + e.phase) * e.drift) * delta;
      e.y += e.vy * delta * (1 + pointer.speed * 0.3);
      if (e.y < -12) {
        e.y = h + 12;
        e.x = Math.random() * w;
      }
      if (e.x < -12) e.x = w + 12;
      if (e.x > w + 12) e.x = -12;

      const flicker = 0.55 + Math.sin(time * 3 + e.phase) * 0.3 + Math.sin(time * 7.3 + e.phase * 2) * 0.15;
      const base = e.kind === "signal" ? SIGNAL : e.kind === "bone" ? BONE : AMBER;
      const alpha = Math.max(0.05, flicker) * (e.kind === "incident" ? 0.9 : 0.55);

      // Soft halo then a bright core: reads as heat, not a dot.
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size * 3.2, 0, Math.PI * 2);
      ctx.fillStyle = rgba(base, alpha * 0.12);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size * (0.7 + flicker * 0.5), 0, Math.PI * 2);
      ctx.fillStyle = rgba(base, alpha);
      ctx.fill();
    }
  }
}
