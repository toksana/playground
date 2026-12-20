import {
  FALLEN_ANGLE,
  GET_UP_DAMPING_RATIO,
  HAT_DAMPING_RATIO,
  HAT_FREQUENCY_HZ,
  KICK_PER_ENERGY,
  TILT_DAMPING_RATIO,
  TILT_FREQUENCY_HZ,
} from './config';
import { HOP_AT_REST, shiverAngle, startHop, stepHop } from './hop';
import type { Hop } from './hop';
import { stepMound } from './mound';
import { nextSantaState, stepCalm } from './santaMachine';
import type { SantaState } from './santaMachine';
import { stepSnowCover } from './snowCover';
import { stepStateSeconds } from './stateTimer';
import {
  kickSpring,
  SPRING_AT_REST,
  springAngle,
  springParams,
  stepSpring,
} from './spring';
import type { Spring2, Vec2 } from './spring';

// Santa's whole pose: body tilt about his feet, the lagging hat, his state.

export interface SantaRig {
  body: Spring2;
  // Hat tilt in world terms; drawn relative to the body.
  hat: Spring2;
  state: SantaState;
  // Seconds in `state`.
  stateSeconds: number;
  calmSeconds: number;
  energy: number;
  // Horizontal direction (rad) the current shake pushes him in.
  shakeAngle: number;
  // Unit tilt direction he fell in.
  fallDirection: Vec2;
  // Snow lying on him in [0, 1].
  snowCover: number;
  // Height of the snow mound he is buried in, in [0, 1].
  mound: number;
  // Hop out of the mound: feet over the floor.
  hop: Hop;
  // Wiggle about his own axis while shaking off (rad).
  shiver: number;
}

export interface RigInput {
  energy: number;
  // A fresh random angle in [0, 2π); used when a shake with no direction
  // starts.
  randomAngle: number;
  // Unit horizontal direction the shake throws him in, or null.
  direction: Vec2 | null;
}

const TILT_PARAMS = springParams(TILT_FREQUENCY_HZ, TILT_DAMPING_RATIO);
const GET_UP_PARAMS = springParams(TILT_FREQUENCY_HZ, GET_UP_DAMPING_RATIO);
const HAT_PARAMS = springParams(HAT_FREQUENCY_HZ, HAT_DAMPING_RATIO);
const UPRIGHT: Vec2 = { x: 0, z: 0 };

export const createSantaRig = (): SantaRig => ({
  body: SPRING_AT_REST,
  hat: SPRING_AT_REST,
  state: 'idle',
  stateSeconds: 0,
  calmSeconds: 0,
  energy: 0,
  shakeAngle: 0,
  fallDirection: UPRIGHT,
  snowCover: 0,
  mound: 0,
  hop: HOP_AT_REST,
  shiver: 0,
});

// Only rises of energy push; decay doesn't pull him back.
export const energyKick = (
  previous: number,
  next: number,
  angle: number,
): Vec2 => {
  const speed = Math.max(0, next - previous) * KICK_PER_ENERGY;
  return { x: Math.cos(angle) * speed, z: Math.sin(angle) * speed };
};

export const tiltTarget = ({ state, fallDirection }: SantaRig): Vec2 =>
  state === 'fallen'
    ? { x: fallDirection.x * FALLEN_ANGLE, z: fallDirection.z * FALLEN_ANGLE }
    : UPRIGHT;

const unit = (v: Vec2): Vec2 => {
  const length = springAngle(v);
  return length > 0 ? { x: v.x / length, z: v.z / length } : UPRIGHT;
};

// The snow stops him at FALLEN_ANGLE: tilt clamped, outward rate dropped.
export const clampToGround = (spring: Spring2): Spring2 => {
  const angle = springAngle(spring);
  if (angle <= FALLEN_ANGLE) return spring;
  const n = unit(spring);
  const outward = Math.max(0, spring.vx * n.x + spring.vz * n.z);
  return {
    x: n.x * FALLEN_ANGLE,
    z: n.z * FALLEN_ANGLE,
    vx: spring.vx - n.x * outward,
    vz: spring.vz - n.z * outward,
  };
};

// How fast the total tilt grows: the rate along the tilt direction.
export const tiltRate = (spring: Spring2): number => {
  const n = unit(spring);
  return spring.vx * n.x + spring.vz * n.z;
};

// A directed shake leans him its way. One with no direction picks a random
// angle when it starts from calm and holds it until calm.
const nextShakeAngle = (
  rig: SantaRig,
  { energy, randomAngle, direction }: RigInput,
): number => {
  if (direction !== null) return Math.atan2(direction.z, direction.x);
  return rig.energy === 0 && energy > 0 ? randomAngle : rig.shakeAngle;
};

// Kick, spring towards the target, stop at the ground; the hat follows.
const moveSpringsOf = (
  rig: SantaRig,
  kick: Vec2,
  deltaSeconds: number,
): Pick<SantaRig, 'body' | 'hat'> => {
  const kicked = kickSpring(rig.body, kick);
  const params = rig.state === 'rising' ? GET_UP_PARAMS : TILT_PARAMS;
  const sprung = stepSpring(kicked, tiltTarget(rig), params, deltaSeconds);
  const body = clampToGround(sprung);
  const hat = stepSpring(rig.hat, body, HAT_PARAMS, deltaSeconds);
  return { body, hat };
};

// State after the move; entering `fallen` remembers which way he fell.
const nextStateOf = (
  rig: SantaRig,
  body: Spring2,
  calmSeconds: number,
  energy: number,
): Pick<SantaRig, 'state' | 'fallDirection'> => {
  const input = {
    tilt: springAngle(body),
    tiltRate: tiltRate(body),
    energy,
    calmSeconds,
    stateSeconds: rig.stateSeconds,
  };
  const state = nextSantaState(rig.state, input);
  const fell = state === 'fallen' && rig.state !== 'fallen';
  return { state, fallDirection: fell ? unit(body) : rig.fallDirection };
};

// Shaking off starts a hop on its first frame; the wiggle runs through it.
const shakeOffMotionOf = (
  rig: SantaRig,
  state: SantaState,
  stateSeconds: number,
  deltaSeconds: number,
): Pick<SantaRig, 'hop' | 'shiver'> => {
  const started = state === 'shakeOff' && rig.state !== 'shakeOff';
  return {
    hop: started ? startHop() : stepHop(rig.hop, deltaSeconds),
    shiver: state === 'shakeOff' ? shiverAngle(stateSeconds) : 0,
  };
};

export const stepSantaRig = (
  rig: SantaRig,
  input: RigInput,
  deltaSeconds: number,
): SantaRig => {
  const shakeAngle = nextShakeAngle(rig, input);
  const kick = energyKick(rig.energy, input.energy, shakeAngle);
  const springs = moveSpringsOf(rig, kick, deltaSeconds);
  const calmSeconds = stepCalm(rig.calmSeconds, input.energy, deltaSeconds);
  const next = nextStateOf(rig, springs.body, calmSeconds, input.energy);
  const { energy } = input;
  const changed = next.state !== rig.state;
  const stateSeconds = stepStateSeconds(
    rig.stateSeconds,
    changed,
    deltaSeconds,
  );
  return {
    ...springs,
    ...next,
    ...shakeOffMotionOf(rig, next.state, stateSeconds, deltaSeconds),
    stateSeconds,
    calmSeconds,
    energy,
    shakeAngle,
    snowCover: stepSnowCover(rig.snowCover, energy, next.state, deltaSeconds),
    mound: stepMound(rig.mound, next.state, deltaSeconds),
  };
};
