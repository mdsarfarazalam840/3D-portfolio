"use client";
/**
 * Wave Grid: an undulating dot lattice in perspective. Rows recede toward the
 * horizon, a traveling wave lifts the surface, and the pointer drops a ripple
 * that ripples outward and decays.
 *
 * Enhanced on the shared theme engine: perspective projection (near dots are
 * larger and brighter), a second slower wave interferes with the first for a
 * more organic surface, and rare amber crests mark where both waves align.
 */
import { useThemeCanvas, rgba, type ThemeFrame } from "@/lib/use-theme-canvas";
import { identity } from "@/lib/identity";

const SIGNAL: [number, number, number] = [56, 225, 255];
const BONE: [number, number, number] = [233, 237, 242];
const AMBER: [number, number, number] = [255, 180, 84];

const COLS = 46;
const ROWS = 30;

export function WaveGrid({ className }: { className?: string }) {
  const canvasRef = useThemeCanvas(paint, { maxDpr: 2, mobileDpr: 1.5 });

  return <canvas ref={canvasRef} className={className} style={{ position: "fixed", inset: 0, zIndex: 0 }} />;

  function paint({ ctx, width, height, time, pointer }: ThemeFrame) {
    const w = width;
    const h = height;
    const t = time * 0.8;

    ctx.fillStyle = identity.ink;
    ctx.fillRect(0, 0, w, h);

    const horizon = h * 0.18;
    const planeH = h - horizon;
    const mx = pointer.active ? pointer.x : -9999;
    const my = pointer.active ? pointer.y : -9999;

    for (let r = 0; r < ROWS; r++) {
      // Depth 0 (far) -> 1 (near).
      const depth = r / (ROWS - 1);
      const ease = depth * depth;
      const yBase = horizon + ease * planeH;
      const spread = 0.25 + ease * 1.35;
      const scale = 0.2 + ease * 1.2;

      for (let c = 0; c < COLS; c++) {
        const cx = c / (COLS - 1) - 0.5;
        const x = w / 2 + cx * w * spread;

        const wave =
          Math.sin(cx * 6 + t) * Math.cos((depth * 3 - t * 0.7)) * 14 +
          Math.sin(cx * 2.6 - depth * 5 + t * 1.3) * 8;

        const dx = mx - x;
        const dy = my - yBase;
        const dist = Math.hypot(dx, dy);
        const ripple = dist < 200 ? Math.cos(dist * 0.03 - t * 5) * ((200 - dist) / 200) * 26 : 0;

        const y = yBase + wave * (0.4 + ease) + ripple;

        const crest = Math.sin(cx * 5 + depth * 6 + t * 0.9);
        const flare = crest > 0.95 && ripple > 10;
        const hot = dist < 140;
        const brightness = 0.18 + ease * 0.4 + Math.max(0, crest) * 0.18;
        const alpha = Math.min(brightness * (hot ? 1.6 : 1), 0.95);

        const color = flare ? AMBER : hot ? BONE : SIGNAL;
        const size = (0.8 + ease * 2) * (1 + Math.max(0, ripple) * 0.02);

        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fillStyle = rgba(color, alpha);
        ctx.fill();

        // A faint trail on the near rows gives the surface some body.
        if (ease > 0.5) {
          ctx.beginPath();
          ctx.arc(x, y, size * 2.6, 0, Math.PI * 2);
          ctx.fillStyle = rgba(color, alpha * 0.1);
          ctx.fill();
        }
      }
    }

    // Horizon haze so the far edge fades instead of ending on a hard line.
    const haze = ctx.createLinearGradient(0, horizon - h * 0.1, 0, horizon + h * 0.25);
    haze.addColorStop(0, rgba([4, 6, 8], 0.9));
    haze.addColorStop(0.5, rgba([6, 34, 43], 0.35));
    haze.addColorStop(1, "transparent");
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, w, horizon + h * 0.25);
  }
}
