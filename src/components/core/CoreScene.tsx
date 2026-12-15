/**
 * The Core scene entry: Canvas + renderer selection.
 *
 * Renderer strategy (2026 pattern):
 *   - WebGPURenderer from three/webgpu with TSL materials. three's
 *     WebGPURenderer internally falls back to a WebGL2 backend when WebGPU is
 *     missing, so one renderer serves both browser generations.
 *   - Tier 1 (mobile / low power): same renderer, capped dpr, simplified scene.
 *   - Tier 0: not mounted at all; App renders a static CSS Core instead.
 *
 * R3F's frame loop calls renderer.render(); WebGPURenderer needs init() first,
 * so the gl factory awaits it before handing the renderer back.
 *
 * 2026 additions: TSL postprocessing for bloom, floating data panels with live
 * signals, scroll-driven parallax elements, and energy field particles.
 */
import { Canvas, useFrame } from "@react-three/fiber";
import { WebGPURenderer } from "three/webgpu";
import type { GLProps } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import CoreAssembly from "./CoreAssembly";
import BloomPass from "./bloom-pass";
import { identity, type QualityTier } from "@/lib/identity";
import { coreProgress } from "@/lib/core-progress";

const createRenderer = (dpr: number): GLProps => {
  return async (defaultProps) => {
    const renderer = new WebGPURenderer({
      canvas: defaultProps.canvas as HTMLCanvasElement | undefined,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    await renderer.init();
    renderer.setPixelRatio(dpr);
    return renderer;
  };
};

/** Floating holographic panel showing a live data point. */
function FloatingPanel({ position, label, value, delay = 0 }: { position: [number, number, number]; label: string; value: string; delay?: number }) {
  const group = useRef<import("three").Group>(null);
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setOpacity(1), delay * 1000);
    return () => clearTimeout(timer);
  }, [delay]);

  useFrame((state) => {
    if (!group.current) return;
    const elapsed = state.clock.getElapsedTime();
    group.current.position.y = position[1] + Math.sin(elapsed * 0.8 + delay) * 0.15;
    group.current.rotation.y = Math.sin(elapsed * 0.4) * 0.1;
  });

  return (
    <group ref={group} position={position}>
      <mesh scale={[1.8, 0.7, 0.01]}>
        <boxGeometry />
        <meshBasicMaterial
          color={identity.signal}
          transparent
          opacity={opacity * 0.08}
          side={2}
        />
      </mesh>
      <group position={[0, 0, 0.02]} scale={[0.85, 0.85, 0.85]}>
        <mesh position={[-0.65, 0.15, 0]}>
          <boxGeometry args={[0.08, 0.08, 0.002]} />
          <meshBasicMaterial color={identity.signal} />
        </mesh>
        <mesh position={[0.2, 0.15, 0]} scale={[1.2, 0.04, 0.002]}>
          <boxGeometry />
          <meshBasicMaterial color="#ffffff" opacity={0.4} transparent />
        </mesh>
        <mesh position={[0.3, -0.1, 0]} scale={[1.8, 0.06, 0.002]}>
          <boxGeometry />
          <meshBasicMaterial color={identity.signal} opacity={0.6} transparent />
        </mesh>
      </group>
    </group>
  );
}

/** Energy field particles swirling around the Core. */
function EnergyField({ tier }: { tier: QualityTier }) {
  const points = useRef<import("three").Points>(null);
  const count = tier === 1 ? 200 : 500;

  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const radius = 8 + Math.random() * 12;
    const height = (Math.random() - 0.5) * 10;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = height;
    positions[i * 3 + 2] = Math.sin(angle) * radius;
  }

  useFrame((state) => {
    if (!points.current) return;
    points.current.rotation.y = state.clock.getElapsedTime() * 0.03;
    points.current.rotation.x = coreProgress.descent * 0.4;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.03} color={identity.signal} transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

/** Scroll-reactive orbital rings that tighten as you descend. */
function OrbitalRings() {
  const group = useRef<import("three").Group>(null);

  useFrame((state) => {
    if (!group.current) return;
    const descent = coreProgress.descent;
    group.current.scale.setScalar(1 - descent * 0.3);
    group.current.rotation.z = state.clock.getElapsedTime() * 0.05 + descent * Math.PI;
  });

  return (
    <group ref={group}>
      {[10, 12, 14].map((radius, i) => (
        <mesh key={radius} rotation={[Math.PI / 2 + i * 0.3, 0, i * 0.5]}>
          <torusGeometry args={[radius, 0.008, 8, 128]} />
          <meshBasicMaterial color={identity.signal} transparent opacity={0.15 - i * 0.03} />
        </mesh>
      ))}
    </group>
  );
}

export default function CoreScene({ tier, paused = false, telemetry }: { tier: QualityTier; paused?: boolean; telemetry?: { uptime: number; mttrMin: number; deploysPerWeek: number } }) {
  const dpr = tier === 1 ? 1.25 : 1.8;
  const live = telemetry ?? { uptime: 99.98, mttrMin: 14, deploysPerWeek: 37 };
  return (
    <Canvas
      dpr={[1, dpr]}
      gl={createRenderer(dpr)}
      frameloop={paused ? "never" : "always"}
      camera={{ position: [0, 0, 22], fov: 42 }}
    >
      <color attach="background" args={[identity.ink]} />
      <fog attach="fog" args={[identity.ink, 10, 26]} />
      <ambientLight intensity={0.35} />
      <directionalLight color="#bff6ff" intensity={2} position={[8, 10, 6]} />
      <pointLight color={identity.signal} intensity={8} distance={30} decay={1.5} position={[7.2, 2.6, 0]} />
      <pointLight color="#FFB454" intensity={2} distance={8} decay={1.5} position={[1.4, -0.8, 0.6]} />

      <CoreAssembly tier={tier} />
      <EnergyField tier={tier} />
      <OrbitalRings />
      {tier === 2 && <BloomPass />}

      {tier === 2 && (
        <>
          <FloatingPanel position={[-6, 3, 2]} label="Uptime" value={`${live.uptime.toFixed(2)}%`} delay={0.3} />
          <FloatingPanel position={[6, -2, 2]} label="MTTR" value={`${live.mttrMin}m`} delay={0.6} />
          <FloatingPanel position={[-5, -3, 3]} label="Deploys" value={`${live.deploysPerWeek}/wk`} delay={0.9} />
        </>
      )}
    </Canvas>
  );
}
