"use client";
import React, { useRef, useEffect } from "react";

// Locked identity palette as raw RGB components so alpha can be composed freely.
const INK = "5,6,8";
const INK_RAISED = "10,12,16";
const SIGNAL = "56,225,255";
const SIGNAL_DIM = "27,126,148";
const SIGNAL_DEEP = "6,34,43";
const BONE = "233,237,242";
const INCIDENT = "255,180,84";

export function GradientFlow({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });
  const rafRef = useRef<number>(0);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W: number, H: number;

    function resize() {
      const isMobile = window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 3);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas!.width = W * dpr;
      canvas!.height = H * dpr;
      canvas!.style.width = W + "px";
      canvas!.style.height = H + "px";
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    const handleMouse = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX / W;
      mouseRef.current.y = e.clientY / H;
    };
    const handleLeave = () => {
      mouseRef.current.x = 0.5;
      mouseRef.current.y = 0.5;
    };
    window.addEventListener("mousemove", handleMouse);
    window.addEventListener("mouseleave", handleLeave);

    function noise(x: number, y: number, t: number): number {
      const n = Math.sin(x * 1.2 + y * 0.8 + t * 0.3) * Math.cos(y * 1.1 - x * 0.7 + t * 0.4)
        + Math.sin(x * 0.6 - y * 0.9 + t * 0.5) * 0.5
        + Math.cos(x * 0.4 + y * 0.3 + t * 0.2) * 0.3;
      return n / 1.8;
    }

    function animate(ts: number) {
      timeRef.current = ts * 0.0004;

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const t = timeRef.current;

      // Ink base so the gradient stops only ever add light, never wash the page out.
      ctx!.fillStyle = `rgb(${INK})`;
      ctx!.fillRect(0, 0, W, H);

      const px = W * mx;
      const py = H * my;
      const n1 = noise(mx, my, t);
      const n2 = noise(mx + 0.3, my + 0.3, t + 1);
      const n3 = noise(mx - 0.2, my + 0.1, t + 2);

      // Pointer-following signal glow: cyan core, deep teal body, ink fade.
      const grad = ctx!.createRadialGradient(px, py, 0, px, py, Math.max(W, H) * 0.9);
      grad.addColorStop(0, `rgba(${SIGNAL}, ${0.08 + Math.max(0, n1) * 0.1})`);
      grad.addColorStop(0.18, `rgba(${SIGNAL_DIM}, ${0.28 + n1 * 0.08})`);
      grad.addColorStop(0.45, `rgba(${SIGNAL_DEEP}, ${0.5 + n2 * 0.1})`);
      grad.addColorStop(0.75, `rgba(${INK_RAISED}, 0.35)`);
      grad.addColorStop(1, `rgba(${INK}, 0)`);

      ctx!.fillStyle = grad;
      ctx!.fillRect(0, 0, W, H);

      // The amber incident accent, spent only on rare noise crests.
      const flare = Math.max(0, n3 - 0.4);
      if (flare > 0) {
        const fx = px + W * 0.12;
        const fy = py - H * 0.1;
        const fg = ctx!.createRadialGradient(fx, fy, 0, fx, fy, Math.max(W, H) * 0.35);
        fg.addColorStop(0, `rgba(${INCIDENT}, ${0.06 * flare})`);
        fg.addColorStop(1, `rgba(${INCIDENT}, 0)`);
        ctx!.fillStyle = fg;
        ctx!.fillRect(0, 0, W, H);
      }

      // Bone vignette keeps the center from going flat.
      const grain = ctx!.createRadialGradient(W * 0.5, H * 0.5, 0, W * 0.5, H * 0.5, Math.max(W, H) * 0.6);
      grain.addColorStop(0, `rgba(${BONE}, 0.03)`);
      grain.addColorStop(1, "transparent");
      ctx!.fillStyle = grain;
      ctx!.fillRect(0, 0, W, H);

      rafRef.current = requestAnimationFrame(animate);
    }

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouse);
      window.removeEventListener("mouseleave", handleLeave);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ position: "fixed", inset: 0, zIndex: 0 }}
    />
  );
}
