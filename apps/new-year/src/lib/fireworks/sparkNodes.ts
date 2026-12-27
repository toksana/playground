import {
  clamp,
  cos,
  float,
  hash,
  instanceIndex,
  max,
  mix,
  select,
  sin,
  smoothstep,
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
  free: 7 * SALT_STRIDE,
  tint: 8 * SALT_STRIDE,
  lightness: 9 * SALT_STRIDE,
} as const;

export const sparkRandom = (salt: number): Node<'float'> =>
  hash(instanceIndex.add(salt));

// Seconds after the burst at which this spark starts to fall.
export const decayStartNode = (u: FireworkUniforms): Node<'float'> =>
  u.decayAfter.add(sparkRandom(SALT.decayDelay).mul(u.decayStagger));

// Free sparks never go to the drawing. Picked by hash, not by index:
// targets follow the line in order, so a range of indices is a piece of it.
export const isFreeNode = (u: FireworkUniforms): Node<'bool'> =>
  sparkRandom(SALT.free).lessThan(u.freeShare);

// Keeps the division finite when the fade-in is tuned down to zero.
const MIN_FADE_SECONDS = 1e-3;

// Glow left in [0, 1]: free sparks burn out from the burst on, the others
// from the moment they start to fall.
export const fadeNode = (u: FireworkUniforms): Node<'float'> => {
  const isFree = isFreeNode(u);
  const start = select(isFree, 0, decayStartNode(u));
  const seconds = select(isFree, u.freeSeconds, u.decaySeconds);
  return clamp(u.time.sub(start).div(seconds), 0, 1).oneMinus();
};

export const fadeInNode = (u: FireworkUniforms): Node<'float'> =>
  clamp(u.time.div(max(u.fadeInSeconds, MIN_FADE_SECONDS)), 0, 1);

// How far into the fade a spark has turned into an ember.
const EMBER_AT = 0.7;

// White-hot at the burst, the palette by the time the shape is held, an
// ember at the end.
export const sparkColorNode = (u: FireworkUniforms): Node<'vec3'> => {
  const tint = mix(u.main, u.accent, sparkRandom(SALT.tint));
  const cooling = smoothstep(0, u.holdAfter, u.time);
  const burning = smoothstep(0, EMBER_AT, fadeNode(u).oneMinus());
  return mix(mix(u.hot, tint, cooling), u.ember, burning);
};

// Swirling air. No component depends on its own axis, so the field has no
// divergence: sparks curl around instead of bunching up. Cheaper than noise.
export const swirlNode = (
  position: Node<'vec3'>,
  time: Node<'float'>,
): Node<'vec3'> => {
  const octave = (p: Node<'vec3'>): Node<'vec3'> =>
    vec3(
      sin(p.y.add(time)).add(cos(p.z.mul(1.3).sub(time))),
      sin(p.z.add(time)).add(cos(p.x.mul(1.3).add(time))),
      sin(p.x.sub(time)).add(cos(p.y.mul(1.3).add(time))),
    );
  return octave(position).add(octave(position.mul(2.3).add(5)).mul(0.5));
};

// How easily the air carries this spark, in [0, 1]. Without the difference
// a falling line would fold like a ribbon instead of crumbling.
export const lightnessNode = (): Node<'float'> => sparkRandom(SALT.lightness);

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
