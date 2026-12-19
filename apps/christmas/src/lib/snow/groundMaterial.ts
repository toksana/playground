import {
  float,
  positionLocal,
  transformNormalToView,
  varying,
  vec3,
} from 'three/tsl';
import type { Node } from 'three/webgpu';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import { HEIGHTMAP_EXTENT } from './config';
import { driftHeightAt } from './heightmapCompute';
import type { Heightmap } from './heightmapCompute';

const SNOW_COLOR = '#e6eefb';
const SNOW_ROUGHNESS = 0.9;

// Height under this vertex, shifted by (dx, dz) in world units.
const heightNear = (heightmap: Heightmap, dx: number, dz: number) =>
  driftHeightAt(heightmap, positionLocal.x.add(dx), positionLocal.z.add(dz));

// Surface normal by central differences one cell apart, in local space.
const driftNormal = (heightmap: Heightmap): Node<'vec3'> => {
  const step = (2 * HEIGHTMAP_EXTENT) / heightmap.size;
  const slopeX = heightNear(heightmap, -step, 0).sub(
    heightNear(heightmap, step, 0),
  );
  const slopeZ = heightNear(heightmap, 0, -step).sub(
    heightNear(heightmap, 0, step),
  );
  return vec3(slopeX, float(2 * step), slopeZ).normalize();
};

// A flat snow disc in local XZ, lifted by the drift. With no heightmap (the
// WebGL fallback) it stays flat.
export const createGroundMaterial = (
  heightmap: Heightmap | null,
): MeshStandardNodeMaterial => {
  const material = new MeshStandardNodeMaterial({
    color: SNOW_COLOR,
    roughness: SNOW_ROUGHNESS,
  });
  if (heightmap === null) return material;
  material.positionNode = positionLocal.add(
    vec3(0, heightNear(heightmap, 0, 0), 0),
  );
  // Computed per vertex: the buffer reads stay out of the fragment stage.
  material.normalNode = transformNormalToView(varying(driftNormal(heightmap)));
  return material;
};
