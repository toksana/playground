import {
  clamp,
  Fn,
  If,
  instancedArray,
  instanceIndex,
  int,
  ivec2,
  mix,
  sqrt,
  textureLoad,
  vec3,
} from 'three/tsl';
import { DataTexture, FloatType, RGBAFormat } from 'three/webgpu';
import type {
  ComputeNode,
  Node,
  StorageBufferNode,
  Vector3,
  WebGPURenderer,
} from 'three/webgpu';
import {
  createUniforms,
  HIDDEN_TIME,
  setPaletteUniforms,
} from './fireworkUniforms';
import type { FireworkUniforms } from './fireworkUniforms';
import type { Palette } from './palettes';
import {
  decayStartNode,
  isFreeNode,
  lightnessNode,
  randomDirection,
  SALT,
  sparkRandom,
  swirlNode,
} from './sparkNodes';
import {
  packTargets,
  TARGET_TEXTURE_WIDTH,
  targetTextureHeight,
  TEXEL_STRIDE,
} from './targetTexture';

// Slowest burst speed as a share of the fastest: sparks leave in a cloud,
// not a thin shell.
const MIN_BURST_SPEED_SHARE = 0.35;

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

// Every spark at the shell, flying outwards; with reduced motion, already on
// the drawing (calmConfig leaves it no speed).
const createBurstPass = (
  { positions, velocities, targets }: FireworkBuffers,
  u: FireworkUniforms,
  count: number,
): ComputeNode =>
  Fn(() => {
    const share = mix(MIN_BURST_SPEED_SHARE, 1, sparkRandom(SALT.burstSpeed));
    positions
      .element(instanceIndex)
      .assign(mix(u.origin, targetNode(targets), u.isCalm));
    velocities
      .element(instanceIndex)
      .assign(randomDirection().mul(u.burstSpeed.mul(share)));
  })().compute(count);

// burst/hold: a damped spring to the target. decay, and free sparks from the
// start: gravity, wind and drag.
// Swirls act on both.
const createUpdatePass = (
  { positions, velocities, targets }: FireworkBuffers,
  u: FireworkUniforms,
  count: number,
): ComputeNode =>
  Fn(() => {
    const position = positions.element(instanceIndex).toVar();
    const velocity = velocities.element(instanceIndex).toVar();
    const acceleration = vec3(0).toVar();

    const swirl = swirlNode(position.mul(u.turbulenceScale), u.time).mul(
      u.turbulence.mul(lightnessNode()),
    );
    const isDrawing = u.time
      .lessThan(decayStartNode(u))
      .and(isFreeNode(u).not());
    If(isDrawing, () => {
      const target = targetNode(targets);
      const k = u.springStiffness;
      const damping = u.dampingRatio.mul(sqrt(k)).mul(2);
      // Gone by the time the shape is held, or the outline would wobble.
      const calming = clamp(u.time.div(u.holdAfter), 0, 1).oneMinus();
      acceleration.assign(
        target
          .sub(position)
          .mul(k)
          .sub(velocity.mul(damping))
          .add(swirl.mul(calming)),
      );
    }).Else(() => {
      const forces = vec3(u.windX, u.gravity, 0);
      acceleration.assign(forces.add(swirl).sub(velocity.mul(u.airDrag)));
    });

    velocity.addAssign(acceleration.mul(u.delta));
    position.addAssign(velocity.mul(u.delta));
    positions.element(instanceIndex).assign(position);
    velocities.element(instanceIndex).assign(velocity);
  })().compute(count);

export interface BurstOptions {
  // Where the shell bursts.
  origin: Vector3;
  palette: Palette;
  isCalm: boolean;
}

export interface FireworkSimulation {
  count: number;
  positions: StorageBufferNode<'vec3'>;
  velocities: StorageBufferNode<'vec3'>;
  uniforms: FireworkUniforms;
  // Sky targets, TARGET_STRIDE floats each, uploaded before the next pass.
  setTargets: (targets: Float32Array) => void;
  // Starts a new salvo from the uploaded targets.
  burst: (renderer: WebGPURenderer, options: BurstOptions) => void;
  // Moves the sparks of the last burst on, also while the next shell climbs.
  step: (renderer: WebGPURenderer, stepSeconds: number) => void;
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
    velocities: buffers.velocities,
    uniforms,
    setTargets: createSetTargets(buffers.targets, count),
    burst: (renderer, { origin, palette, isCalm }) => {
      uniforms.isCalm.value = isCalm ? 1 : 0;
      setPaletteUniforms(uniforms, palette);
      uniforms.origin.value.copy(origin);
      uniforms.time.value = 0;
      renderer.compute(burstPass);
    },
    step: (renderer, stepSeconds) => {
      uniforms.time.value += stepSeconds;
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
