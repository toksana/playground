import { MAX_SPRING_STEP_SECONDS } from './config';

// A 2D damped spring: a lean along X and Z (rad) and its rates.

export interface Vec2 {
  x: number;
  z: number;
}

export interface Spring2 {
  x: number;
  z: number;
  vx: number;
  vz: number;
}

export interface SpringParams {
  stiffness: number;
  damping: number;
}

export const SPRING_AT_REST: Spring2 = { x: 0, z: 0, vx: 0, vz: 0 };

// Natural frequency and damping ratio (1 = critical) → k and c of
// a'' = -k (a - target) - c a'.
export const springParams = (
  frequencyHz: number,
  dampingRatio: number,
): SpringParams => {
  const omega = 2 * Math.PI * frequencyHz;
  return { stiffness: omega * omega, damping: 2 * dampingRatio * omega };
};

// One semi-implicit Euler step: velocity first, then position from it.
const substep = (
  spring: Spring2,
  target: Vec2,
  { stiffness, damping }: SpringParams,
  dt: number,
): Spring2 => {
  const ax = -stiffness * (spring.x - target.x) - damping * spring.vx;
  const az = -stiffness * (spring.z - target.z) - damping * spring.vz;
  const vx = spring.vx + ax * dt;
  const vz = spring.vz + az * dt;
  return { x: spring.x + vx * dt, z: spring.z + vz * dt, vx, vz };
};

// Advances the spring towards `target` by `deltaSeconds`, in equal
// substeps no longer than MAX_SPRING_STEP_SECONDS.
export const stepSpring = (
  spring: Spring2,
  target: Vec2,
  params: SpringParams,
  deltaSeconds: number,
): Spring2 => {
  if (!(deltaSeconds > 0)) return spring;
  const steps = Math.ceil(deltaSeconds / MAX_SPRING_STEP_SECONDS);
  const dt = deltaSeconds / steps;
  return Array.from({ length: steps }).reduce<Spring2>(
    (current) => substep(current, target, params, dt),
    spring,
  );
};

// An instant push: adds `impulse` (rad/s) to the rates.
export const kickSpring = (spring: Spring2, impulse: Vec2): Spring2 => ({
  ...spring,
  vx: spring.vx + impulse.x,
  vz: spring.vz + impulse.z,
});

export const springAngle = (spring: Vec2): number =>
  Math.hypot(spring.x, spring.z);
