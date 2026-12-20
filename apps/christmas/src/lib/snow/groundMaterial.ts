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
import type { DriftField } from './driftField';

// Also the look of any snow lying on the floor, such as Santa's mound.
export const SNOW_COLOR = '#e6eefb';
export const SNOW_ROUGHNESS = 0.9;

// Height under this vertex, shifted by (dx, dz) in world units.
const heightNear = (field: DriftField, dx: number, dz: number) =>
  field.heightAt(positionLocal.x.add(dx), positionLocal.z.add(dz));

// Surface normal by central differences one cell apart, in local space.
const driftNormal = (field: DriftField): Node<'vec3'> => {
  const step = (2 * HEIGHTMAP_EXTENT) / field.resolution;
  const slopeX = heightNear(field, -step, 0).sub(heightNear(field, step, 0));
  const slopeZ = heightNear(field, 0, -step).sub(heightNear(field, 0, step));
  return vec3(slopeX, float(2 * step), slopeZ).normalize();
};

// A flat snow disc in local XZ, lifted by the drift.
export const createGroundMaterial = (
  field: DriftField,
): MeshStandardNodeMaterial => {
  const material = new MeshStandardNodeMaterial({
    color: SNOW_COLOR,
    roughness: SNOW_ROUGHNESS,
  });
  material.positionNode = positionLocal.add(
    vec3(0, heightNear(field, 0, 0), 0),
  );
  // Computed per vertex: the buffer reads stay out of the fragment stage.
  material.normalNode = transformNormalToView(varying(driftNormal(field)));
  return material;
};
