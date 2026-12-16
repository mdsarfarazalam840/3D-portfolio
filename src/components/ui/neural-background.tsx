"use client";
/**
 * Neural: connected node mesh with pointer influence. The palette is locked:
 * bone is the quiet traffic, signal cyan is the live path, amber is spent on
 * a single incident node that beats faster and pings a ring every few seconds.
 *
 * Enhanced on the shared theme engine: edges carry a traveling pulse that
 * passes along the mesh, the incident node radiates a ping ring, and the whole
 * canvas pauses itself offscreen and under reduced motion.
 */
import { useRef } from "react";
import { useThemeCanvas, rgba, type ThemeFrame } from "@/lib/use-theme-canvas";
import { identity } from "@/lib/identity";

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: [number, number, number];
  pulse: number;
  pulseSpeed: number;
  incident: boolean;
}

const BONE: [number, number, number] = [233, 237, 242];
const SIGNAL: [number, number, number] = [56, 225, 255];
const DEEP: [number, number, number] = [6, 34, 43];
const AMBER: [number, number, number] = [255, 180, 84];

const MAX_EDGE = 150;

function spawn(width: number, height: number): Node[] {
  const isMobile = width < 768;
  const count = Math.min(Math.floor((width * height) / (isMobile ? 30000 : 15000)), isMobile ? 30 : 60);
  return Array.from({ length: count }, (_, index) => {
    const roll = Math.random();
    const color = roll < 0.5 ? BONE : roll < 0.8 ? DEEP : SIGNAL;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      radius: Math.random() * 2 + 1,
      color,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: Math.random() * 0.02 + 0.01,
      // One amber node in the whole mesh, chosen at build time.
      incident: index % 23 === 7,
    };
  });
}

export function NeuralBackground({ className }: { className?: string }) {
  const nodesRef = useRef<{ width: number; height: number; items: Node[] }>({ width: 0, height: 0, items: [] });

  const canvasRef = useThemeCanvas(paint, { maxDpr: 2, mobileDpr: 1.5 });

  return <canvas ref={canvasRef} className={className} style={{ position: "fixed", inset: 0, zIndex: 0 }} />;

  function paint({ ctx, width, height, time, delta, pointer }: ThemeFrame) {
    if (nodesRef.current.width !== width || nodesRef.current.height !== height) {
      nodesRef.current = { width, height, items: spawn(width, height) };
    }
    const nodes = nodesRef.current.items;

    // Gradient wash: ink field easing into signal deep.
    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, identity.ink);
    bg.addColorStop(0.5, identity.inkRaised);
    bg.addColorStop(1, identity.signalDeep);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const active = pointer.active;
    const mx = active ? pointer.x : width / 2;
    const my = active ? pointer.y : height / 2;

    for (const n of nodes) {
      if (active) {
        const dx = mx - n.x;
        const dy = my - n.y;
        const dist = Math.hypot(dx, dy);
        const influence = 200 + pointer.speed * 80;
        if (dist < influence) {
          const force = ((influence - dist) / influence) * (0.4 + pointer.speed * 0.5);
          n.vx -= (dx / (dist || 1)) * force * delta * 6;
          n.vy -= (dy / (dist || 1)) * force * delta * 6;
        }
      }
      const maxSpeed = 1.2 + pointer.speed * 0.5;
      const speed = Math.hypot(n.vx, n.vy);
      if (speed > maxSpeed) {
        n.vx = (n.vx / speed) * maxSpeed;
        n.vy = (n.vy / speed) * maxSpeed;
      }
      n.vx *= 0.98;
      n.vy *= 0.98;
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > width) {
        n.vx *= -0.8;
        n.x = Math.max(0, Math.min(width, n.x));
      }
      if (n.y < 0 || n.y > height) {
        n.vy *= -0.8;
        n.y = Math.max(0, Math.min(height, n.y));
      }
      n.pulse += n.pulseSpeed;
    }

    // Edges: bone-cored strands that heat toward signal near the pointer and
    // carry a traveling pulse along their length.
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        const reach = MAX_EDGE + pointer.speed * 30;
        if (dist >= reach) continue;

        const proximity = 1 - dist / reach;
        const nearPointer = active
          ? Math.min(Math.hypot(mx - a.x, my - a.y), Math.hypot(mx - b.x, my - b.y))
          : Infinity;
        const heat = nearPointer < 150 ? 1 - nearPointer / 150 : 0;
        const opacity = Math.min(proximity * (0.24 + heat * 0.5) * (1 + pointer.speed * 0.2), 1);

        const incident = a.incident || b.incident;
        const pulsePhase = (time * 0.35 + dist * 0.02) % 1;
        const pulseWidth = Math.max(0, Math.sin(pulsePhase * Math.PI));
        const edgeColor = incident ? AMBER : SIGNAL;

        const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        g.addColorStop(0, rgba(BONE, opacity * 0.7));
        g.addColorStop(0.5 - pulseWidth * 0.2, rgba(BONE, opacity * 0.7));
        g.addColorStop(0.5, rgba(edgeColor, Math.max(opacity, pulseWidth * 0.9)));
        g.addColorStop(0.5 + pulseWidth * 0.2, rgba(BONE, opacity * 0.7));
        g.addColorStop(1, rgba(BONE, opacity * 0.7));

        ctx.strokeStyle = g;
        ctx.lineWidth = 0.5 + proximity * 1.2 + heat * 1.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    // Nodes: soft halo + bright core; the incident node pings a ring.
    for (const n of nodes) {
      const beat = n.incident ? 0.5 + Math.sin(n.pulse * 4) * 0.5 : 0.5 + Math.sin(n.pulse) * 0.5;
      const radius = n.radius * (1 + beat * 0.4) * (1 + pointer.speed * 0.15);

      if (n.incident) {
        const cycle = (time + 3) % 4;
        if (cycle < 1) {
          const ring = cycle * 56;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius + ring, 0, Math.PI * 2);
          ctx.strokeStyle = rgba(AMBER, (1 - cycle) * 0.5);
          ctx.lineWidth = 1.5 * (1 - cycle);
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(n.x, n.y, radius * 3.2, 0, Math.PI * 2);
      ctx.fillStyle = rgba(n.color, 0.16 + beat * 0.12);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = rgba(n.incident ? AMBER : n.color, 0.55 + beat * 0.4);
      ctx.fill();
    }
  }
}
