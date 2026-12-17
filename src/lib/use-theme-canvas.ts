/**
 * Shared engine for every 2D canvas background theme.
 *
 * Each theme supplies a pure `paint(frame)` function; this hook owns the
 * boilerplate that used to be copy-pasted (and subtly broken) in every file:
 *
 *   - DPR-capped sizing with one resize listener that is always removed
 *   - pointer tracking (mouse + touch), deactivated on leave
 *   - a single rAF loop that pauses while the tab is hidden
 *   - reduced motion: one representative static frame, no loop
 *
 * Keeping this in one place means a theme can never leak listeners on switch
 * or keep burning CPU in a background tab.
 */
import { useEffect, useRef } from "react";

export interface ThemeFrame {
  ctx: CanvasRenderingContext2D;
  /** CSS pixels, already scaled by dpr on the context. */
  width: number;
  height: number;
  dpr: number;
  /** Seconds since the theme mounted. */
  time: number;
  /** Seconds since the previous frame, clamped for tab-switch gaps. */
  delta: number;
  pointer: {
    x: number;
    y: number;
    /** False until the pointer enters, and after it leaves. */
    active: boolean;
    /** 0..~2, decays every frame: fast movement brightens the pointer field. */
    speed: number;
  };
}

export type ThemePaint = (frame: ThemeFrame) => void;

interface ThemeCanvasOptions {
  /** DPR cap on desktop. 2 is crisp without paying 9x fill rate at 3. */
  maxDpr?: number;
  /** DPR cap on small screens, where fill rate matters most. */
  mobileDpr?: number;
}

/** Time handed to the single static frame drawn under reduced motion. */
const STILL_TIME = 6.5;

export function useThemeCanvas(
  paint: ThemePaint,
  options: ThemeCanvasOptions = {},
): React.RefObject<HTMLCanvasElement | null> {
  const { maxDpr = 2, mobileDpr = 1.5 } = options;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  // Keep the latest paint without restarting the loop on every render.
  const paintRef = useRef(paint);
  paintRef.current = paint;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -9999, y: -9999, active: false, speed: 0 };
    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let last = performance.now();
    const start = last;

    const paintStill = () => {
      paintRef.current({
        ctx,
        width,
        height,
        dpr,
        time: STILL_TIME,
        delta: 1 / 60,
        pointer,
      });
    };

    const frame = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;
      pointer.speed *= 0.92;
      paintRef.current({
        ctx,
        width,
        height,
        dpr,
        time: (now - start) / 1000,
        delta,
        pointer,
      });
      raf = requestAnimationFrame(frame);
    };

    const startLoop = () => {
      if (raf || reduced) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stopLoop = () => {
      if (!raf) return;
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const resize = () => {
      const isMobile = window.innerWidth < 768;
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? mobileDpr : maxDpr);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced) paintStill();
    };

    const trackPointer = (x: number, y: number) => {
      const dx = pointer.active ? x - pointer.x : 0;
      const dy = pointer.active ? y - pointer.y : 0;
      pointer.speed = Math.min(Math.hypot(dx, dy) / 6, 2);
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
    };
    const onMouse = (e: MouseEvent) => trackPointer(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) trackPointer(touch.clientX, touch.clientY);
    };
    const onLeave = () => {
      pointer.active = false;
      pointer.speed = 0;
      pointer.x = -9999;
      pointer.y = -9999;
    };
    const onVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else if (reduced) {
        paintStill();
      } else {
        startLoop();
      }
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouse, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("mouseleave", onLeave);
    window.addEventListener("touchend", onLeave, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    if (reduced) paintStill();
    else startLoop();

    return () => {
      stopLoop();
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("touchend", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [maxDpr, mobileDpr]);

  return canvasRef;
}

/**
 * Shared helpers for themes: hex to rgba, and a lerp between two RGB triples.
 */
export function hexToRgb(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

export function rgba(rgb: [number, number, number], alpha: number): string {
  return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;
}

export function mix(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}
