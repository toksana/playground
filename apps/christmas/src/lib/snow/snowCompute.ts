import {
  cos,
  exp,
  float,
  Fn,
  hash,
  If,
  instancedArray,
  instanceIndex,
  max,
  mix,
  mx_noise_vec3,
  sin,
  sqrt,
  uniform,
  vec3,
} from 'three/tsl';
import type {
  ComputeNode,
  Node,
  StorageBufferNode,
  UniformNode,
  WebGPURenderer,
} from 'three/webgpu';
import {
  CALM_SWIRL,
  CURL_EPSILON,
  DRAG_PER_SECOND,
  FALL_SPEED_MAX,
  FALL_SPEED_MIN,
  FLAKE_FALLING,
  FLAKE_RESTING,
  FLAKE_SIZE,
  FLOOR_Y,
  LIFT_SPEED_MAX,
  LIFT_SPEED_MIN,
  MAX_STEP_SECONDS,
  SNOW_WALL_RADIUS,
  SWIRL_DRIFT,
  SWIRL_FREQUENCY,
  SWIRL_SPEED,
  WALL_RESTITUTION,
} from './config';
import { createAccumulatePass, driftSurfaceAt } from './heightmapCompute';
import type { Heightmap } from './heightmapCompute';

// hash() works on uints: each per-flake random value reads hash(index + salt).
// Salts are 2^20 apart, so their ranges never overlap for counts below that.
const SALT_STRIDE = 1 << 20;
const SALT = {
  spawnHeight: 1 * SALT_STRIDE,
  spawnRadius: 2 * SALT_STRIDE,
  spawnAngle: 3 * SALT_STRIDE,
  fallSpeed: 4 * SALT_STRIDE,
  liftThreshold: 5 * SALT_STRIDE,
  liftSpeed: 6 * SALT_STRIDE,
  liftSway: 7 * SALT_STRIDE,
  restHeight: 8 * SALT_STRIDE,
} as const;

const TAU = 2 * Math.PI;

export interface SnowUniforms {
  // Shake energy in [0, 1].
  energy: UniformNode<'float', number>;
  // Simulation step, already clamped to MAX_STEP_SECONDS.
  delta: UniformNode<'float', number>;
  // Accumulated simulation time: R3F's clock restarts when the tab returns.
  time: UniformNode<'float', number>;
}

export interface SnowSimulation {
  count: number;
  positions: StorageBufferNode<'vec3'>;
  // Queues one simulation step; the first call also spawns the flakes.
  step: (
    renderer: WebGPURenderer,
    energy: number,
    deltaSeconds: number,
  ) => void;
  // Frees the compute pipelines and bindings. three r186 has no public way to
  // destroy storage buffers: the renderer holds them weakly, so they are
  // collected once the simulation and its material are gone.
  dispose: () => void;
}

const random = (salt: number): Node<'float'> => hash(instanceIndex.add(salt));

// Somewhere inside the wall sphere above the floor.
const spawnPosition = (): Node<'vec3'> => {
  const y = mix(FLOOR_Y, SNOW_WALL_RADIUS, random(SALT.spawnHeight));
  const maxRadius = sqrt(max(float(SNOW_WALL_RADIUS ** 2).sub(y.mul(y)), 0));
  const radius = maxRadius.mul(sqrt(random(SALT.spawnRadius)));
  const angle = random(SALT.spawnAngle).mul(TAU);
  return vec3(cos(angle).mul(radius), y, sin(angle).mul(radius));
};

// Divergence-free swirl: the curl of a 3D noise field, by central differences.
const curlNoise = (p: Node<'vec3'>): Node<'vec3'> => {
  const sample = (offset: [number, number, number]) =>
    mx_noise_vec3(p.add(vec3(...offset)));
  const e = CURL_EPSILON;
  const [x0, x1] = [sample([-e, 0, 0]), sample([e, 0, 0])];
  const [y0, y1] = [sample([0, -e, 0]), sample([0, e, 0])];
  const [z0, z1] = [sample([0, 0, -e]), sample([0, 0, e])];
  return vec3(
    y1.z.sub(y0.z).sub(z1.y.sub(z0.y)),
    z1.x.sub(z0.x).sub(x1.z.sub(x0.z)),
    x1.y.sub(x0.y).sub(y1.x.sub(y0.x)),
  ).div(2 * e);
};

// Velocity relaxes towards terminal fall plus swirl, as in a thick liquid.
const relaxVelocity = (
  position: Node<'vec3'>,
  velocity: Node<'vec3'>,
  { energy, delta, time }: SnowUniforms,
): void => {
  const fallSpeed = mix(FALL_SPEED_MIN, FALL_SPEED_MAX, random(SALT.fallSpeed));
  const field = position.mul(SWIRL_FREQUENCY).add(time.mul(SWIRL_DRIFT));
  const swirl = curlNoise(field).mul(energy.add(CALM_SWIRL).mul(SWIRL_SPEED));
  const target = swirl.add(vec3(0, fallSpeed.negate(), 0));
  const blend = float(1).sub(exp(delta.mul(-DRAG_PER_SECOND)));
  velocity.assign(mix(velocity, target, blend));
  position.addAssign(velocity.mul(delta));
};

// Back onto the sphere; the outward part of the velocity flips and loses energy.
const bounceOffWall = (position: Node<'vec3'>, velocity: Node<'vec3'>) => {
  const distance = position.length();
  If(distance.greaterThan(SNOW_WALL_RADIUS), () => {
    const normal = position.div(distance);
    position.assign(normal.mul(SNOW_WALL_RADIUS));
    const outward = max(velocity.dot(normal), 0);
    velocity.subAssign(normal.mul(outward.mul(1 + WALL_RESTITUTION)));
  });
};

// World y of the snow surface under a point: the drift, or the bare floor.
type SurfaceAt = (position: Node<'vec3'>) => Node<'float'>;

const flatFloor: SurfaceAt = () => float(FLOOR_Y);

const surfaceOf = (heightmap: Heightmap | null): SurfaceAt =>
  heightmap === null
    ? flatFloor
    : (position) => driftSurfaceAt(heightmap, position.x, position.z);

// A resting flake sits on the surface, a little jittered so the layer
// doesn't look printed. The drift fades to 0 at the glass, so a flake raised
// onto it stays inside the sphere.
const restOnSurface = (position: Node<'vec3'>, surfaceAt: SurfaceAt) => {
  position.y.assign(
    surfaceAt(position).add(random(SALT.restHeight).mul(FLAKE_SIZE)),
  );
};

// Below the snow surface: stop and rest on it.
const landOnSurface = (
  position: Node<'vec3'>,
  velocity: Node<'vec3'>,
  state: Node<'float'>,
  surfaceAt: SurfaceAt,
) => {
  If(position.y.lessThan(surfaceAt(position)), () => {
    restOnSurface(position, surfaceAt);
    velocity.assign(vec3(0));
    state.assign(FLAKE_RESTING);
  });
};

// A shake lifts the share of resting flakes that its energy reaches.
const liftIfShaken = (
  velocity: Node<'vec3'>,
  state: Node<'float'>,
  energy: Node<'float'>,
) => {
  If(random(SALT.liftThreshold).lessThan(energy), () => {
    const up = mix(LIFT_SPEED_MIN, LIFT_SPEED_MAX, random(SALT.liftSpeed));
    const sway = random(SALT.liftSway).sub(0.5).mul(up);
    velocity.assign(vec3(sway, up.mul(energy), sway.negate()));
    state.assign(FLAKE_FALLING);
  });
};

interface SnowBuffers {
  positions: StorageBufferNode<'vec3'>;
  velocities: StorageBufferNode<'vec3'>;
  states: StorageBufferNode<'float'>;
}

const createInitPass = (
  { positions, velocities, states }: SnowBuffers,
  count: number,
): ComputeNode =>
  Fn(() => {
    positions.element(instanceIndex).assign(spawnPosition());
    velocities.element(instanceIndex).assign(vec3(0));
    states.element(instanceIndex).assign(FLAKE_FALLING);
  })().compute(count);

// Resting flakes may be lifted, or ride the drift as it changes; falling
// ones move, bounce and may land.
const createUpdatePass = (
  { positions, velocities, states }: SnowBuffers,
  uniforms: SnowUniforms,
  surfaceAt: SurfaceAt,
  count: number,
): ComputeNode =>
  Fn(() => {
    const position = positions.element(instanceIndex).toVar();
    const velocity = velocities.element(instanceIndex).toVar();
    const state = states.element(instanceIndex).toVar();

    If(state.equal(FLAKE_RESTING), () => {
      liftIfShaken(velocity, state, uniforms.energy);
      If(state.equal(FLAKE_RESTING), () => {
        restOnSurface(position, surfaceAt);
      });
    }).Else(() => {
      relaxVelocity(position, velocity, uniforms);
      bounceOffWall(position, velocity);
      landOnSurface(position, velocity, state, surfaceAt);
    });

    positions.element(instanceIndex).assign(position);
    velocities.element(instanceIndex).assign(velocity);
    states.element(instanceIndex).assign(state);
  })().compute(count);

interface DriftPasses {
  // Run before the flakes move: reset the counts.
  before: ComputeNode[];
  // Run after: count resting flakes, then smooth them into heights.
  after: ComputeNode[];
  dispose: () => void;
}

const NO_DRIFT: DriftPasses = { before: [], after: [], dispose: () => {} };

const createDriftPasses = (
  heightmap: Heightmap | null,
  { positions, states }: SnowBuffers,
  count: number,
): DriftPasses => {
  if (heightmap === null) return NO_DRIFT;
  const accumulate = createAccumulatePass(heightmap, positions, states, count);
  return {
    before: [heightmap.clear],
    after: [accumulate, ...heightmap.smooth],
    dispose: () => accumulate.dispose(),
  };
};

const createStep = (
  init: ComputeNode,
  passes: ComputeNode[],
  uniforms: SnowUniforms,
): SnowSimulation['step'] => {
  let isSpawned = false;
  return (renderer, energy, deltaSeconds) => {
    if (!isSpawned) {
      renderer.compute(init);
      isSpawned = true;
    }
    const clamped = Math.min(deltaSeconds, MAX_STEP_SECONDS);
    uniforms.energy.value = energy;
    uniforms.delta.value = clamped;
    uniforms.time.value += clamped;
    passes.forEach((pass) => renderer.compute(pass));
  };
};

// `heightmap` = null: flakes rest on the flat floor (the WebGL fallback has
// no atomics). The heightmap's own passes are disposed by its owner.
export const createSnowSimulation = (
  count: number,
  heightmap: Heightmap | null,
): SnowSimulation => {
  const buffers: SnowBuffers = {
    positions: instancedArray(count, 'vec3'),
    velocities: instancedArray(count, 'vec3'),
    states: instancedArray(count, 'float'),
  };
  const uniforms: SnowUniforms = {
    energy: uniform(0),
    delta: uniform(0),
    time: uniform(0),
  };
  const init = createInitPass(buffers, count);
  const update = createUpdatePass(
    buffers,
    uniforms,
    surfaceOf(heightmap),
    count,
  );
  const drift = createDriftPasses(heightmap, buffers, count);
  const passes = [...drift.before, update, ...drift.after];
  return {
    count,
    positions: buffers.positions,
    step: createStep(init, passes, uniforms),
    dispose: () => {
      init.dispose();
      update.dispose();
      drift.dispose();
    },
  };
};
