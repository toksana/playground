import {
  cos,
  float,
  Fn,
  hash,
  If,
  instancedArray,
  instanceIndex,
  int,
  ivec2,
  mix,
  sin,
  sqrt,
  textureLoad,
  uniform,
  vec3,
} from 'three/tsl';
import { DataTexture, FloatType, RGBAFormat, Vector3 } from 'three/webgpu';
import type {
  ComputeNode,
  Node,
  StorageBufferNode,
  UniformNode,
  WebGPURenderer,
} from 'three/webgpu';
import type { FireworkConfig } from './config';
import {
  packTargets,
  TARGET_TEXTURE_WIDTH,
  targetTextureHeight,
  TEXEL_STRIDE,
} from './targetTexture';

// hash() works on uints: each per-spark random value reads hash(index + salt).
// Salts are 2^20 apart, so their ranges never overlap below a million sparks.
const SALT_STRIDE = 1 << 20;
const SALT = {
  directionZ: 1 * SALT_STRIDE,
  directionAngle: 2 * SALT_STRIDE,
  burstSpeed: 3 * SALT_STRIDE,
  decayDelay: 4 * SALT_STRIDE,
  flickerPhase: 5 * SALT_STRIDE,
} as const;

// Slowest burst speed as a share of the fastest: sparks leave in a cloud,
// not a thin shell.
const MIN_BURST_SPEED_SHARE = 0.35;

export const sparkRandom = (salt: number): Node<'float'> =>
  hash(instanceIndex.add(salt));

export interface FireworkUniforms {
  // Seconds since the burst; negative during the ascent, so sparks hide.
  time: UniformNode<'float', number>;
  // This frame's step, already clamped.
  delta: UniformNode<'float', number>;
  // Where the shell bursts.
  origin: UniformNode<'vec3', Vector3>;
  // Seconds after the burst at which the shape is held.
  holdAfter: UniformNode<'float', number>;
  // Seconds after the burst at which the first sparks start to fall.
  decayAfter: UniformNode<'float', number>;
  decayStagger: UniformNode<'float', number>;
  decaySeconds: UniformNode<'float', number>;
  springStiffness: UniformNode<'float', number>;
  dampingRatio: UniformNode<'float', number>;
  burstSpeed: UniformNode<'float', number>;
  gravity: UniformNode<'float', number>;
  windX: UniformNode<'float', number>;
  airDrag: UniformNode<'float', number>;
  sparkSize: UniformNode<'float', number>;
  flickerAmount: UniformNode<'float', number>;
  flickerHz: UniformNode<'float', number>;
}

// Before the first launch: far before any burst, so nothing shows.
const HIDDEN_TIME = -1e6;

const createUniforms = (): FireworkUniforms => ({
  time: uniform(HIDDEN_TIME),
  delta: uniform(0),
  origin: uniform(new Vector3()),
  holdAfter: uniform(0),
  decayAfter: uniform(0),
  decayStagger: uniform(0),
  decaySeconds: uniform(1),
  springStiffness: uniform(0),
  dampingRatio: uniform(0),
  burstSpeed: uniform(0),
  gravity: uniform(0),
  windX: uniform(0),
  airDrag: uniform(0),
  sparkSize: uniform(0),
  flickerAmount: uniform(0),
  flickerHz: uniform(0),
});

// Copies the tuning into the uniforms; cheap, so it runs every frame.
export const syncUniforms = (u: FireworkUniforms, c: FireworkConfig): void => {
  u.holdAfter.value = c.burstSeconds;
  u.decayAfter.value = c.burstSeconds + c.holdSeconds;
  u.decayStagger.value = c.decayStagger;
  u.decaySeconds.value = c.decaySeconds;
  u.springStiffness.value = c.springStiffness;
  u.dampingRatio.value = c.dampingRatio;
  u.burstSpeed.value = c.burstSpeed;
  u.gravity.value = c.gravity;
  u.windX.value = c.windX;
  u.airDrag.value = c.airDrag;
  u.sparkSize.value = c.sparkSize;
  u.flickerAmount.value = c.flickerAmount;
  u.flickerHz.value = c.flickerHz;
};

// Seconds after the burst at which this spark starts to fall.
export const decayStartNode = (u: FireworkUniforms): Node<'float'> =>
  u.decayAfter.add(sparkRandom(SALT.decayDelay).mul(u.decayStagger));

export const flickerPhaseNode = (): Node<'float'> =>
  sparkRandom(SALT.flickerPhase).mul(2 * Math.PI);

// Uniform on the unit sphere.
const randomDirection = (): Node<'vec3'> => {
  const z = sparkRandom(SALT.directionZ).mul(2).sub(1);
  const angle = sparkRandom(SALT.directionAngle).mul(2 * Math.PI);
  const ring = sqrt(float(1).sub(z.mul(z)));
  return vec3(cos(angle).mul(ring), sin(angle).mul(ring), z);
};

interface TargetStore {
  texture: DataTexture;
  texels: Float32Array;
}

// A texture, not a storage buffer: the WebGL 2 backend of three r186 never
// uploads a storage buffer again after its first compute pass, so every
// launch would repeat the first drawing.
const createTargetStore = (count: number): TargetStore => {
  const height = targetTextureHeight(count);
  const texels = new Float32Array(TARGET_TEXTURE_WIDTH * height * TEXEL_STRIDE);
  const texture = new DataTexture(
    texels,
    TARGET_TEXTURE_WIDTH,
    height,
    RGBAFormat,
    FloatType,
  );
  texture.needsUpdate = true;
  return { texture, texels };
};

// This spark's target.
const targetNode = ({ texture }: TargetStore): Node<'vec3'> => {
  const texel = ivec2(
    int(instanceIndex.mod(TARGET_TEXTURE_WIDTH)),
    int(instanceIndex.div(TARGET_TEXTURE_WIDTH)),
  );
  return textureLoad(texture, texel).xyz;
};

interface FireworkBuffers {
  positions: StorageBufferNode<'vec3'>;
  velocities: StorageBufferNode<'vec3'>;
  targets: TargetStore;
}

// Every spark at the shell, flying outwards.
const createBurstPass = (
  { positions, velocities }: FireworkBuffers,
  u: FireworkUniforms,
  count: number,
): ComputeNode =>
  Fn(() => {
    const share = mix(MIN_BURST_SPEED_SHARE, 1, sparkRandom(SALT.burstSpeed));
    positions.element(instanceIndex).assign(u.origin);
    velocities
      .element(instanceIndex)
      .assign(randomDirection().mul(u.burstSpeed.mul(share)));
  })().compute(count);

// burst/hold: a damped spring to the target. decay: gravity, wind and drag.
const createUpdatePass = (
  { positions, velocities, targets }: FireworkBuffers,
  u: FireworkUniforms,
  count: number,
): ComputeNode =>
  Fn(() => {
    const position = positions.element(instanceIndex).toVar();
    const velocity = velocities.element(instanceIndex).toVar();
    const acceleration = vec3(0).toVar();

    If(u.time.lessThan(decayStartNode(u)), () => {
      const target = targetNode(targets);
      const k = u.springStiffness;
      const damping = u.dampingRatio.mul(sqrt(k)).mul(2);
      acceleration.assign(
        target.sub(position).mul(k).sub(velocity.mul(damping)),
      );
    }).Else(() => {
      const forces = vec3(u.windX, u.gravity, 0);
      acceleration.assign(forces.sub(velocity.mul(u.airDrag)));
    });

    velocity.addAssign(acceleration.mul(u.delta));
    position.addAssign(velocity.mul(u.delta));
    positions.element(instanceIndex).assign(position);
    velocities.element(instanceIndex).assign(velocity);
  })().compute(count);

export interface FireworkSimulation {
  count: number;
  positions: StorageBufferNode<'vec3'>;
  uniforms: FireworkUniforms;
  // Sky targets, TARGET_STRIDE floats each, uploaded before the next pass.
  setTargets: (targets: Float32Array) => void;
  // Puts every spark at `origin` with its burst velocity.
  burst: (renderer: WebGPURenderer, origin: Vector3) => void;
  // One step `timeSinceBurst` seconds after the burst.
  step: (
    renderer: WebGPURenderer,
    timeSinceBurst: number,
    stepSeconds: number,
  ) => void;
  // Hides every spark until the next burst.
  hide: () => void;
  // Frees the compute pipelines and the targets. Storage buffers are held
  // weakly by the renderer (three r186 has no public way to destroy them).
  dispose: () => void;
}

const createSetTargets =
  ({ texture, texels }: TargetStore, count: number) =>
  (sky: Float32Array): void => {
    packTargets(sky, count, texels);
    texture.needsUpdate = true;
  };

// Buffers are made once per count; each launch only rewrites the targets.
export const createFireworkSimulation = (count: number): FireworkSimulation => {
  const buffers: FireworkBuffers = {
    positions: instancedArray(count, 'vec3'),
    velocities: instancedArray(count, 'vec3'),
    targets: createTargetStore(count),
  };
  const uniforms = createUniforms();
  const burstPass = createBurstPass(buffers, uniforms, count);
  const updatePass = createUpdatePass(buffers, uniforms, count);
  return {
    count,
    positions: buffers.positions,
    uniforms,
    setTargets: createSetTargets(buffers.targets, count),
    burst: (renderer, origin) => {
      uniforms.origin.value.copy(origin);
      renderer.compute(burstPass);
    },
    step: (renderer, timeSinceBurst, stepSeconds) => {
      uniforms.time.value = timeSinceBurst;
      uniforms.delta.value = stepSeconds;
      renderer.compute(updatePass);
    },
    hide: () => {
      uniforms.time.value = HIDDEN_TIME;
    },
    dispose: () => {
      burstPass.dispose();
      updatePass.dispose();
      buffers.targets.texture.dispose();
    },
  };
};
