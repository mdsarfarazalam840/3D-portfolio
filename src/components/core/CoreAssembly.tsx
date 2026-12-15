/**
 * The Core: one monumental object, five depth layers.
 *
 * A film prop, not a demo primitive. Machined rings surround a plasma heart;
 * scrolling descends the camera through the layers of a real system
 * (Edge -> Network -> Cluster -> Pod -> Core) so sections become spatial
 * moments of one continuous object.
 *
 * Rendering: TSL node materials on a WebGPURenderer, which falls back to
 * WebGL2 by itself on browsers without WebGPU. All geometry is generated,
 * so the scene costs zero asset downloads.
 */
import { useFrame } from "@react-three/fiber";
import { BufferGeometry, Float32BufferAttribute, Group, Mesh, PointLight } from "three";
import { useMemo, useRef } from "react";
import { MeshBasicNodeMaterial, PointsNodeMaterial } from "three/webgpu";
import { coreProgress } from "@/lib/core-progress";
import { identity, prefersReducedMotion, type QualityTier } from "@/lib/identity";
import { dustNode, incidentRingNode, plasmaCoreNode, ringNode } from "./core-materials";

type RingSpec = {
  radius: number;
  tube: number;
  tilt: [number, number, number];
  spin: [number, number, number];
  incident?: boolean;
};

/** Five machined rings, outermost first: one per depth layer. */
const ringSpecs: RingSpec[] = [
  { radius: 4.6, tube: 0.016, tilt: [0.32, 0.1, 0.4], spin: [0.02, 0.05, 0] },
  { radius: 3.6, tube: 0.022, tilt: [1.25, 0.6, 0.2], spin: [-0.04, 0.02, 0.03] },
  { radius: 2.7, tube: 0.03, tilt: [0.2, 1.35, 0.9], spin: [0.02, -0.05, 0.01] },
  { radius: 1.95, tube: 0.018, tilt: [1.05, 0.15, 1.3], spin: [-0.03, 0.04, 0] },
  { radius: 1.35, tube: 0.026, tilt: [0.6, 0.9, 0.3], spin: [0.05, 0.02, -0.02], incident: true },
];

function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function DataDust({ count, radius }: { count: number; radius: number }) {
  const geometry = useMemo(() => {
    const random = seededRandom(7);
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const r = radius * (0.35 + random() * 0.65);
      const theta = random() * Math.PI * 2;
      const phi = Math.acos(2 * random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.7;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(positions, 3));
    return g;
  }, [count, radius]);

  const material = useMemo(() => {
    const m = new PointsNodeMaterial({ size: 0.02, transparent: true, depthWrite: false });
    m.colorNode = dustNode();
    return m;
  }, []);

  return <points args={[geometry, material]} />;
}

function CoreAssembly({ tier }: { tier: QualityTier }) {
  const root = useRef<Group>(null);
  const cage = useRef<Group>(null);
  const heart = useRef<Group>(null);
  const smoothed = useRef({ x: 0, y: 0 });
  const ringMeshes = useRef<(Mesh | null)[]>([]);
  const reducedMotion = useMemo(() => prefersReducedMotion(), []);
  const lightRef = useRef<PointLight | null>(null);
  const coreMeshRef = useRef<Mesh | null>(null);

  const ringMaterials = useMemo(
    () =>
      ringSpecs.map((spec) => {
        const material = new MeshBasicNodeMaterial();
        material.colorNode = spec.incident ? incidentRingNode() : ringNode(0.75 + spec.radius * 0.04);
        material.transparent = true;
        material.opacity = 0.92;
        return material;
      }),
    [],
  );

  const coreMaterial = useMemo(() => {
    const material = new MeshBasicNodeMaterial();
    material.colorNode = plasmaCoreNode(tier === 1 ? 0.9 : 1.15);
    return material;
  }, [tier]);

  // Ambient glow sphere behind the Core — cheap, cinematic halo.
  const glowMaterial = useMemo(() => {
    const m = new MeshBasicNodeMaterial();
    m.colorNode = plasmaCoreNode(0.35);
    m.transparent = true;
    m.opacity = 0.35;
    m.depthWrite = false;
    return m;
  }, []);

  useFrame((state, delta) => {
    const elapsed = state.clock.getElapsedTime();
    const damp = Math.min(1, delta * 8);
    smoothed.current.x += (state.pointer.x - smoothed.current.x) * damp;
    smoothed.current.y += (state.pointer.y - smoothed.current.y) * damp;

    const descent = coreProgress.descent;

    if (root.current) {
      // Scroll is the storytelling engine: the object turns and breathes
      // toward the viewer as the camera descends the layers.
      root.current.position.z = descent * 2.6;
      root.current.position.y = descent * 0.8;
      root.current.rotation.y = reducedMotion
        ? 0.4
        : elapsed * 0.06 + smoothed.current.x * 0.25 + descent * Math.PI * 0.6;
      root.current.rotation.x = reducedMotion ? -0.08 : smoothed.current.y * 0.16 + Math.sin(elapsed * 0.2) * 0.03;
      root.current.scale.setScalar(1 - descent * 0.18);
    }

    if (cage.current) {
      cage.current.rotation.z = reducedMotion ? 0 : elapsed * 0.02;
    }

    if (heart.current) {
      const breathe = reducedMotion ? 1 : 1 + Math.sin(elapsed * 1.4) * 0.035;
      heart.current.scale.setScalar(breathe);
    }

    // Cinematic light sweep: a point light orbits the Core so the rings catch
    // passing highlights as you descend. One moving light source, no
    // post-processing pass required.
    const light = lightRef.current;
    if (light) {
      const angle = elapsed * 0.18;
      const sweepRadius = 7.2 + descent * 1.2;
      const height = Math.sin(elapsed * 0.35) * 2.6;
      light.position.set(Math.cos(angle) * sweepRadius, height, Math.sin(angle) * sweepRadius);
    }

    // Pointer-reactive ring flare: dim every ring except the one nearest
    // where the pointer points, making the object feel physical.
    const px = smoothed.current.x;
    const py = smoothed.current.y;
    const nearest = Math.floor(((px + 1) / 2) * ringSpecs.length);
    const index = Math.min(Math.max(nearest, 0), ringSpecs.length - 1);

    ringMeshes.current.forEach((mesh, i) => {
      if (!mesh) return;
      const spin = ringSpecs[i].spin;
      mesh.rotation.x += spin[0] * delta;
      mesh.rotation.y += spin[1] * delta;
      mesh.rotation.z += spin[2] * delta;

      const material = mesh.material as MeshBasicNodeMaterial;
      material.opacity = i === index ? 1.0 : 0.55;
    });
  });

  const segments = tier === 1 ? [64, 96, 128, 96, 64] : [160, 220, 280, 220, 160];

  return (
    <group ref={root}>
      <mesh scale={6.6} material={glowMaterial}>
        <sphereGeometry args={[1, 48, 48]} />
      </mesh>

      <group ref={cage}>
        {ringSpecs.map((spec, index) => (
          <mesh
            key={spec.radius}
            ref={(mesh) => {
              ringMeshes.current[index] = mesh;
            }}
            rotation={spec.tilt}
            material={ringMaterials[index]}
          >
            <torusGeometry args={[spec.radius, spec.tube, 8, segments[index]]} />
          </mesh>
        ))}
      </group>

      <group ref={heart}>
        <mesh ref={(m) => { coreMeshRef.current = m; }} material={coreMaterial}>
          <icosahedronGeometry args={[0.9, tier === 1 ? 4 : 6]} />
        </mesh>
      </group>

      <pointLight
        ref={lightRef}
        color={identity.signal}
        intensity={tier === 1 ? 6 : 16}
        distance={18}
        decay={1.5}
        position={[7.2, 2.6, 0]}
      />
      <pointLight color="#FFB454" intensity={tier === 1 ? 1.5 : 3} distance={5} decay={2} position={[1.4, -0.8, 0.6]} />

      {tier === 2 && <DataDust count={420} radius={6.5} />}
    </group>
  );
}

export default CoreAssembly;
