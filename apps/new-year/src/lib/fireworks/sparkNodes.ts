import {
  cos,
  float,
  hash,
  instanceIndex,
  mix,
  sin,
  sqrt,
  vec3,
} from 'three/tsl';
import type { Node } from 'three/webgpu';
import type { FireworkUniforms } from './fireworkUniforms';

// hash() works on uints: each per-spark random value reads hash(index + salt).
// Salts are 2^20 apart, so their ranges never overlap below a million sparks.
const SALT_STRIDE = 1 << 20;
export const SALT = {
  directionZ: 1 * SALT_STRIDE,
  directionAngle: 2 * SALT_STRIDE,
  burstSpeed: 3 * SALT_STRIDE,
  decayDelay: 4 * SALT_STRIDE,
  flickerPhase: 5 * SALT_STRIDE,
  glint: 6 * SALT_STRIDE,
} as const;

export const sparkRandom = (salt: number): Node<'float'> =>
  hash(instanceIndex.add(salt));

// Seconds after the burst at which this spark starts to fall.
export const decayStartNode = (u: FireworkUniforms): Node<'float'> =>
  u.decayAfter.add(sparkRandom(SALT.decayDelay).mul(u.decayStagger));

export const flickerPhaseNode = (): Node<'float'> =>
  sparkRandom(SALT.flickerPhase).mul(2 * Math.PI);

// Most sparks are dim and a few are bright, so single sparks stay visible
// inside a dense line. The mean is about 1.
const GLINT_POWER = 6;
const GLINT_DIM = 0.4;
const GLINT_BRIGHT = 4.6;

export const glintNode = (): Node<'float'> =>
  mix(GLINT_DIM, GLINT_BRIGHT, sparkRandom(SALT.glint).pow(GLINT_POWER));

// Uniform on the unit sphere.
export const randomDirection = (): Node<'vec3'> => {
  const z = sparkRandom(SALT.directionZ).mul(2).sub(1);
  const angle = sparkRandom(SALT.directionAngle).mul(2 * Math.PI);
  const ring = sqrt(float(1).sub(z.mul(z)));
  return vec3(cos(angle).mul(ring), sin(angle).mul(ring), z);
};
