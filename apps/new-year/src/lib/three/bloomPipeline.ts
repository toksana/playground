import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { pass, vec4 } from 'three/tsl';
import { RenderPipeline } from 'three/webgpu';
import type { Camera, Scene, WebGPURenderer } from 'three/webgpu';
import type { FireworkConfig } from '@/lib/fireworks/config';

// Thousands of sparks overlap at the burst point. Without a ceiling on what
// feeds the glow, that one spot would flash over the whole screen.
const MAX_GLOW_INPUT = 0.8;

type BloomConfig = Pick<
  FireworkConfig,
  'bloomStrength' | 'bloomRadius' | 'bloomThreshold'
>;

export interface BloomPipeline {
  sync: (config: BloomConfig) => void;
  render: () => void;
  dispose: () => void;
}

// The scene plus a glow around its bright parts, blurred at `scale` of the
// screen resolution.
export const createBloomPipeline = (
  renderer: WebGPURenderer,
  scene: Scene,
  camera: Camera,
  scale: number,
): BloomPipeline => {
  const scenePass = pass(scene, camera);
  const color = scenePass.getTextureNode('output');
  const glow = bloom(vec4(color.rgb.min(MAX_GLOW_INPUT), 1));
  glow.setResolutionScale(scale);
  const pipeline = new RenderPipeline(renderer, color.add(glow));
  return {
    sync: (c) => {
      glow.strength.value = c.bloomStrength;
      glow.radius.value = c.bloomRadius;
      glow.threshold.value = c.bloomThreshold;
    },
    render: () => pipeline.render(),
    dispose: () => {
      pipeline.dispose();
      glow.dispose();
      scenePass.dispose();
    },
  };
};
