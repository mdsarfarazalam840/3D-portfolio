/**
 * TSL bloom post-processing for the Core scene (WebGPU renderer).
 *
 * Wires three's RenderPipeline: scene pass -> bloom -> additive composite.
 * R3F still owns the frame loop; this component renders the pipeline instead
 * of the default renderer.render() call by taking over the render priority.
 *
 * Only mounted on tier 2: bloom is the most expensive pass, and the simplified
 * tier already skips dust and halves particle counts.
 */
import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { RenderPipeline } from "three/webgpu";
import { pass } from "three/tsl";
import { bloom } from "three/examples/jsm/tsl/display/BloomNode.js";

export default function BloomPass({ strength = 0.9, radius = 0.4, threshold = 0.6 }: { strength?: number; radius?: number; threshold?: number }) {
  const { gl, scene, camera, size } = useThree();

  const pipeline = useMemo(() => {
    const renderer = gl as unknown as import("three/webgpu").WebGPURenderer;
    const scenePass = pass(scene, camera);
    const scenePassColor = scenePass.getTextureNode("output");
    const bloomPass = bloom(scenePassColor, strength, radius, threshold);
    const pipeline = new RenderPipeline(renderer);
    pipeline.outputNode = scenePassColor.add(bloomPass);
    return { pipeline, bloomPass };
  }, [gl, scene, camera, strength, radius, threshold]);

  useEffect(() => {
    pipeline.bloomPass.setSize(size.width, size.height);
  }, [pipeline, size.width, size.height]);

  useEffect(() => () => pipeline.pipeline.dispose(), [pipeline]);

  // Priority > 0 takes over rendering from R3F's default render.
  useFrame(() => {
    pipeline.pipeline.render();
  }, 1);

  return null;
}
