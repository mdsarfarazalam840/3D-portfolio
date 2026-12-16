"use client";
/**
 * Lattice: a volumetric wire lattice drifting in perspective. Columns of
 * vertical struts recede toward a vanishing point, nodes pulse on a shared
 * phase, and the pointer bends nearby strands like a magnetic field.
 */
import { useThemeCanvas, rgba, type ThemeFrame } from "@/lib/use-theme-canvas";
import { identity } from "@/lib/identity";

const SIGNAL = [56, 225, 255] as [number, number, number];
const BONE = [233, 237, 242] as [number, number, number];
const DEEP = [6, 34, 43] as [number, number, number];

const COLS = 22;
const ROWS = 14;

export function Lattice({ className }: { className?: string }) {
  const canvasRef = useThemeCanvas(paint, { maxDpr: 2, mobileDpr: 1.5 });

  return <canvas ref={canvasRef} className={className} style={{ position: "fixed", inset: 0, zIndex: 0 }} />;

  function paint({ ctx, width, height, time, pointer }: ThemeFrame) {
    const w = width;
    const h = height;
    ctx.fillStyle = identity.ink;
    ctx.fillRect(0, 0, w, h);

    const horizon = h * 0.62;
    const vpX = w / 2 + Math.sin(time * 0.07) * w * 0.06;
    const vpY = horizon - h * 0.1;

    // Floor grid receding to the vanishing point.
    ctx.lineWidth = 1;
    for (let r = 0; r < ROWS; r++) {
      const z = (r + 1) / ROWS;
      const ease = z * z;
      const y = horizon + ease * h * 0.55 - Math.sin(time * 0.6 + r * 0.4) * 6 * z;
      const spread = w * (0.35 + ease * 1.1);
      const alpha = 0.05 + 0.22 * (1 - z);
      ctx.strokeStyle = rgba(DEEP, alpha + 0.12);
      ctx.beginPath();
      ctx.moveTo(vpX - spread, y);
      ctx.lineTo(vpX + spread, y);
      ctx.stroke();
    }

    // Vertical struts, bent by the pointer like a magnetic field.
    for (let c = 0; c < COLS; c++) {
      const t = c / (COLS - 1) - 0.5;
      const baseX = w / 2 + t * w * 1.4;
      ctx.beginPath();
      for (let s = 0; s <= 24; s++) {
        const p = s / 24;
        const y = horizon - (1 - p) * h * 0.1 + p * h * 0.75;
        const persp = 0.2 + p * 0.8;
        let x = vpX + (baseX - vpX) * persp;
        if (pointer.active) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 220) {
            const force = ((220 - dist) / 220) ** 2 * (18 + pointer.speed * 20);
            x += (dx / (dist || 1)) * force;
          }
        }
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      const near = 1 - Math.abs(t) * 1.2;
      ctx.strokeStyle = rgba(SIGNAL, 0.08 + 0.16 * Math.max(0, near));
      ctx.stroke();
    }

    // Nodes at intersections: a sparse subset pulses on a shared phase.
    for (let r = 0; r < ROWS; r += 2) {
      const z = (r + 1) / ROWS;
      const ease = z * z;
      const y = horizon + ease * h * 0.55;
      for (let c = 2; c < COLS; c += 3) {
        const t = c / (COLS - 1) - 0.5;
        const x = vpX + (w / 2 + t * w * 1.4 - vpX) * (0.2 + ease * 0.8);
        const pulse = 0.5 + Math.sin(time * 1.4 + r * 0.9 + c * 0.6) * 0.5;
        const alpha = (0.1 + pulse * 0.3) * (1 - z * 0.7);
        const color = pulse > 0.92 ? BONE : SIGNAL;
        ctx.fillStyle = rgba(color, alpha);
        ctx.beginPath();
        ctx.arc(x, y, 1 + pulse * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Horizon glow keeps the vanishing point alive.
    const glow = ctx.createRadialGradient(vpX, vpY, 0, vpX, vpY, w * 0.5);
    glow.addColorStop(0, rgba(SIGNAL, 0.07));
    glow.addColorStop(0.5, rgba(DEEP, 0.16));
    glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  }
}
