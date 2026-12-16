/**
 * Persistent page-level 3D layer: a WebGL particle depth field that sits
 * behind the entire site. Two point clouds (fine dust + sparse glow) rotate and
 * parallax with pointer and scroll, and the camera dollies as the page scrolls,
 * so every section is framed inside a living 3D space.
 *
 *   - tier 0: not mounted; AppBackground paints the CSS starfield fallback
 *   - tier 1 (mobile / low power): fewer points, capped dpr
 *   - tier 2 (desktop): full depth field
 *   - reduced motion: one static frame (frameloop="demand"), no animation
 *
 * Plain `WebGLRenderer` is deliberate: this layer only draws points, so it
 * needs nothing from the WebGPU node pipeline, and WebGL is available on far
 * more devices. If the context can't be created, `onUnavailable` lets the app
 * fall back to a 2D canvas theme instead of leaving the page blank.
 *
 * All per-point data is static (computed once); the frame loop only touches a
 * group transform and the camera, so it stays allocation-free and cheap even
 * while the Core hero renders on its own canvas.
 */
"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { WebGLRenderer } from "three";
import type { GLProps } from "@react-three/fiber";
import { coreProgress } from "@/lib/core-progress";
import { prefersReducedMotion } from "@/lib/identity";

interface Props {
  tier: 1 | 2;
  reduced?: boolean;
  onUnavailable?: () => void;
}

function PageLayerCanvas({ tier, reduced, onUnavailable }: Props) {
  const dpr = tier === 1 ? 1.25 : 1.6;
  const renderer = useMemo<GLProps>(() => {
    return (defaultProps) => {
      try {
        const r = new WebGLRenderer({
          canvas: defaultProps.canvas as HTMLCanvasElement | undefined,
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
        r.setPixelRatio(dpr);
        return r;
      } catch (error) {
        console.warn("Depth field renderer unavailable, switching theme:", error);
        onUnavailable?.();
        // R3F needs a renderer back; hand it the one it would have built.
        return new WebGLRenderer({ canvas: defaultProps.canvas as HTMLCanvasElement | undefined });
      }
    };
  }, [dpr, onUnavailable]);

  return (
    <Canvas
      gl={renderer}
      camera={{ position: [0, 0, 28], fov: 45 }}
      frameloop={reduced ? "demand" : "always"}
      dpr={[1, dpr]}
      style={{ position: "fixed", inset: 0, zIndex: 0 }}
    >
      <DepthField tier={tier} />
    </Canvas>
  );
}

/** Static per-point data, shared by the dust and glow layers. */
function usePointCloud(count: number, radius: number) {
  return useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const signal = [0.22, 0.88, 1.0];
    const bone = [0.91, 0.93, 0.95];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = radius * (0.35 + 0.65 * Math.random());
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.7;
      positions[i * 3 + 2] = r * Math.cos(phi);
      // Depth blend: far points lean cyan, near points lean bone.
      const near = 1 - (r / radius - 0.35) / 0.65;
      const k = 0.35 + near * 0.65;
      colors[i * 3] = signal[0] * (1 - k) + bone[0] * k;
      colors[i * 3 + 1] = signal[1] * (1 - k) + bone[1] * k;
      colors[i * 3 + 2] = signal[2] * (1 - k) + bone[2] * k;
    }
    return { positions, colors };
  }, [count, radius]);
}

function DepthField({ tier }: { tier: 1 | 2 }) {
  const group = useRef<import("three").Group>(null);
  const pointer = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const dustCount = tier === 1 ? 900 : 2200;
  const glowCount = tier === 1 ? 60 : 140;
  const dust = usePointCloud(dustCount, tier === 1 ? 16 : 22);
  const glow = usePointCloud(glowCount, tier === 1 ? 15 : 21);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.getElapsedTime();
    const scroll = coreProgress.scrollY / 2000;
    group.current.rotation.x = t * 0.012 + scroll * 0.05;
    group.current.rotation.y = t * 0.01 + pointer.current.x * 0.06;
    group.current.rotation.z = pointer.current.y * 0.04;
    // Camera dolly: the field drifts past as the page descends.
    state.camera.position.z = 28 - Math.min(scroll, 1.5) * 6;
    state.camera.position.x = pointer.current.x * 1.2;
    state.camera.position.y = -pointer.current.y * 0.8;
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <group ref={group}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dust.positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[dust.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          vertexColors
          transparent
          opacity={0.5}
          size={0.06}
          sizeAttenuation
          depthWrite={false}
          depthTest={false}
        />
      </points>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[glow.positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[glow.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          vertexColors
          transparent
          opacity={0.85}
          size={0.24}
          sizeAttenuation
          depthWrite={false}
          depthTest={false}
          blending={2}
        />
      </points>
    </group>
  );
}

export default function PersistentPageLayer({
  tier,
  onUnavailable,
}: {
  tier: 0 | 1 | 2;
  onUnavailable?: () => void;
}) {
  if (tier === 0) return null;
  return <PageLayerCanvas tier={tier} reduced={prefersReducedMotion()} onUnavailable={onUnavailable} />;
}
