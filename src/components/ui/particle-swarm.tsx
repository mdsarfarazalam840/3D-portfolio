"use client";
/**
 * Particle Swarm: a drifting field of glowing motes. Most are signal cyan,
 * some are bone highlights, and a rare amber one marks the incident accent.
 *
 * Enhanced on the shared theme engine: the pointer now deflects particles with
 * a distance falloff (instead of attracting everything), nearby particles
 * connect with hairline strands, and each mote's glow breathes on its own
 * phase so the swarm reads as alive rather than uniformly pulsing.
 */
import { useRef } from "react";
import { useThemeCanvas, rgba, type ThemeFrame } from "@/lib/use-theme-canvas";
import { identity } from "@/lib/identity";

const SIGNAL: [number, number, number] = [56, 225, 255];
const BONE: [number, number, number] = [233, 237, 242];
const AMBER: [number, number, number] = [255, 180, 84];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  kind: "signal" | "bone" | "incident";
}

function spawn(width: number, height: number): Particle[] {
  const isMobile = width < 768;
  const count = Math.min(Math.floor((width * height) / (isMobile ? 24000 : 12000)), isMobile ? 65 : 130);
  return Array.from({ length: count }, () => {
    const roll = Math.random();
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      size: Math.random() * 2.5 + 1,
      alpha: Math.random() * 0.5 + 0.2,
      phase: Math.random() * Math.PI * 2,
      kind: roll < 0.75 ? "signal" : roll < 0.95 ? "bone" : "incident",
    };
  });
}

export function ParticleSwarm({ className }: { className?: string }) {
  const swarmRef = useRef<{ width: number; height: number; items: Particle[] }>({ width: 0, height: 0, items: [] });

  const canvasRef = useThemeCanvas(paint, { maxDpr: 2, mobileDpr: 1.5 });

  return <canvas ref={canvasRef} className={className} style={{ position: "fixed", inset: 0, zIndex: 0 }} />;

  function paint({ ctx, width, height, time, delta, pointer }: ThemeFrame) {
    if (swarmRef.current.width !== width || swarmRef.current.height !== height) {
      swarmRef.current = { width, height, items: spawn(width, height) };
    }
    const particles = swarmRef.current.items;

    ctx.fillStyle = identity.ink;
    ctx.fillRect(0, 0, width, height);

    const mx = pointer.active ? pointer.x : -9999;
    const my = pointer.active ? pointer.y : -9999;

    for (const p of particles) {
      const dx = p.x - mx;
      const dy = p.y - my;
      const dist = Math.hypot(dx, dy);

      // Deflection: particles near the pointer are pushed away, hardest at the center.
      if (dist < 250 && dist > 0.001) {
        const force = ((250 - dist) / 250) * 0.9;
        p.vx += (dx / dist) * force * delta * 30;
        p.vy += (dy / dist) * force * delta * 30;
      }

      const maxV = 2;
      const spd = Math.hypot(p.vx, p.vy);
      if (spd > maxV) {
        p.vx = (p.vx / spd) * maxV;
        p.vy = (p.vy / spd) * maxV;
      }
      p.vx *= 0.99;
      p.vy *= 0.99;
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;
      if (p.y < -10) p.y = height + 10;
      if (p.y > height + 10) p.y = -10;

      const breath = 0.7 + Math.sin(time * 1.6 + p.phase) * 0.3;
      const r = p.size * breath;
      const base = p.kind === "signal" ? SIGNAL : p.kind === "bone" ? BONE : AMBER;

      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 3, 0, Math.PI * 2);
      ctx.fillStyle = rgba(base, p.alpha * 0.14 * breath);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = rgba(base, p.alpha * breath);
      ctx.fill();
    }

    // Constellation strands between close particles: gives the swarm structure.
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d > 90) continue;
        ctx.strokeStyle = rgba(SIGNAL, (1 - d / 90) * 0.12);
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }
}
