import {
  EROSION_CREST_SCALE,
  EROSION_SLOPE_SCALE,
  LOOSE_SNOW_SHARE,
  SHELTERED_SNOW_SHARE,
  STRONG_SHAKE_ENERGY,
} from './config';

// Pure erosion maths, mirrored by the TSL nodes in erosionCompute.ts.

// Drift heights at a spot and one step away along each axis.
export interface DriftTaps {
  center: number;
  left: number;
  right: number;
  near: number;
  far: number;
}

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

const smoothstep = (edge0: number, edge1: number, value: number): number => {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

// How exposed a spot is, in [0, 1]: how far it sticks out above its
// neighbours (a crest) plus how steep it is. Hollows and flat snow give 0.
export const driftExposure = (
  { center, left, right, near, far }: DriftTaps,
  step: number,
): number => {
  const neighbourMean = (left + right + near + far) / 4;
  const crest = Math.max(0, center - neighbourMean) / EROSION_CREST_SCALE;
  const slope = Math.hypot(right - left, far - near) / (2 * step);
  return clamp01(crest + slope / EROSION_SLOPE_SCALE);
};

// Chance in [0, 1] that a resting flake is lifted this step. A weak shake
// takes only loose snow from exposed spots; past STRONG_SHAKE_ENERGY it
// takes all exposed snow and some sheltered snow too.
export const liftChance = (energy: number, exposure: number): number => {
  const strength = smoothstep(STRONG_SHAKE_ENERGY, 1, energy);
  const exposed = exposure * mix(LOOSE_SNOW_SHARE, 1, strength);
  const sheltered = strength * SHELTERED_SNOW_SHARE;
  return clamp01(energy * Math.max(exposed, sheltered));
};
