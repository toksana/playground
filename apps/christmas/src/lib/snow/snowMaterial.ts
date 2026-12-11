import {
  color,
  instanceIndex,
  mix,
  normalLocal,
  positionLocal,
} from 'three/tsl';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import type { StorageBufferNode } from 'three/webgpu';

// Unlit until the scene gets lights: faces turned up read brighter.
const FLAKE_TOP = '#ffffff';
const FLAKE_SIDE = '#9fb8d6';

// One mesh, `count` instances: each instance reads its centre from the
// simulation buffer, so no instance matrices are uploaded.
export const createSnowMaterial = (
  positions: StorageBufferNode<'vec3'>,
): MeshBasicNodeMaterial => {
  const material = new MeshBasicNodeMaterial();
  material.positionNode = positions.element(instanceIndex).add(positionLocal);
  material.colorNode = mix(
    color(FLAKE_SIDE),
    color(FLAKE_TOP),
    normalLocal.y.mul(0.5).add(0.5),
  );
  return material;
};
