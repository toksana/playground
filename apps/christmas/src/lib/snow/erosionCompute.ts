import { clamp, float, max, mix, smoothstep, vec2 } from 'three/tsl';
import type { Node } from 'three/webgpu';
import {
  EROSION_CREST_SCALE,
  EROSION_SLOPE_SCALE,
  HEIGHTMAP_EXTENT,
  LOOSE_SNOW_SHARE,
  SHELTERED_SNOW_SHARE,
  STRONG_SHAKE_ENERGY,
} from './config';
import type { DriftField } from './driftField';

// TSL twin of erosion.ts driftExposure, with taps one cell apart as the
// ground normal uses.
export const exposureAt = (
  { heightAt, resolution }: DriftField,
  position: Node<'vec3'>,
): Node<'float'> => {
  const step = (2 * HEIGHTMAP_EXTENT) / resolution;
  const tap = (dx: number, dz: number) =>
    heightAt(position.x.add(dx), position.z.add(dz));
  const center = tap(0, 0);
  const [left, right] = [tap(-step, 0), tap(step, 0)];
  const [near, far] = [tap(0, -step), tap(0, step)];
  const neighbourMean = left.add(right).add(near).add(far).mul(0.25);
  const crest = max(center.sub(neighbourMean), 0).div(EROSION_CREST_SCALE);
  const slope = vec2(right.sub(left), far.sub(near))
    .length()
    .div(2 * step);
  return clamp(crest.add(slope.div(EROSION_SLOPE_SCALE)), 0, 1);
};

// TSL twin of erosion.ts liftChance.
export const liftChanceNode = (
  energy: Node<'float'>,
  exposure: Node<'float'>,
): Node<'float'> => {
  const strength = smoothstep(STRONG_SHAKE_ENERGY, 1, energy);
  const exposed = exposure.mul(mix(float(LOOSE_SNOW_SHARE), 1, strength));
  const sheltered = strength.mul(SHELTERED_SNOW_SHARE);
  return clamp(energy.mul(max(exposed, sheltered)), 0, 1);
};
