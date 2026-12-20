import {
  color,
  materialColor,
  materialMetalness,
  materialRoughness,
  mix,
  normalWorld,
  smoothstep,
} from 'three/tsl';
import type { MeshStandardNodeMaterial, UniformNode } from 'three/webgpu';

// Matches the drift's snow: slightly blue-white, matte, never metal.
const SNOW_COLOR = '#f4f7fb';
const SNOW_ROUGHNESS = 0.9;

// World normal.y over which a surface goes from bare to fully snowed:
// flat tops hold snow, flanks steeper than about 45° shed it.
const SNOW_MASK_START = 0.35;
const SNOW_MASK_FULL = 0.75;

// Whitens the up-facing side of a material by `cover` in [0, 1]. The
// material's own colour, roughness and metalness stay its base, so the
// mask works on any of Santa's materials.
export const withSnowCover = (
  material: MeshStandardNodeMaterial,
  cover: UniformNode<'float', number>,
): MeshStandardNodeMaterial => {
  const facingUp = smoothstep(SNOW_MASK_START, SNOW_MASK_FULL, normalWorld.y);
  const snow = facingUp.mul(cover);
  material.colorNode = mix(materialColor, color(SNOW_COLOR), snow);
  material.roughnessNode = mix(materialRoughness, SNOW_ROUGHNESS, snow);
  material.metalnessNode = mix(materialMetalness, 0, snow);
  return material;
};
