import type { Vec2 } from '@/lib/santa/spring';
import {
  ENERGY_EPSILON,
  ENERGY_HALF_LIFE_SECONDS,
  MAX_WIND,
  WIND_EPSILON,
  WIND_HALF_LIFE_SECONDS,
  WIND_PER_IMPULSE,
} from './config';

// The shake every consumer reads: snow, Santa and (later) sound.
// Energy in [0, 1]: impulses add to it, time drains it exponentially.
// Direction: unit horizontal (x, z) the contents are thrown towards, by
// inertia the opposite of how the glass moved; null for a shake with no
// direction (Space, an up-down jolt). Wind: a short sideways gust along it.

export const MAX_ENERGY = 1;

export interface ShakeState {
  energy: number;
  direction: Vec2 | null;
  wind: Vec2;
}

export interface Impulse {
  strength: number;
  direction: Vec2 | null;
}

const NO_WIND: Vec2 = { x: 0, z: 0 };

export const SHAKE_AT_REST: ShakeState = {
  energy: 0,
  direction: null,
  wind: NO_WIND,
};

export const addImpulse = (energy: number, impulse: number): number =>
  Math.min(MAX_ENERGY, Math.max(0, energy + impulse));

export const decayEnergy = (
  energy: number,
  deltaSeconds: number,
  halfLifeSeconds: number = ENERGY_HALF_LIFE_SECONDS,
): number => {
  const next = energy * 0.5 ** (Math.max(0, deltaSeconds) / halfLifeSeconds);
  return next < ENERGY_EPSILON ? 0 : next;
};

const lengthOf = ({ x, z }: Vec2): number => Math.hypot(x, z);

const scale = ({ x, z }: Vec2, factor: number): Vec2 => ({
  x: x * factor,
  z: z * factor,
});

const clampLength = (v: Vec2, maxLength: number): Vec2 => {
  const length = lengthOf(v);
  return length > maxLength ? scale(v, maxLength / length) : v;
};

// Unit vector, or null for a zero one.
export const unitOrNull = (v: Vec2): Vec2 | null => {
  const length = lengthOf(v);
  return length > 0 ? scale(v, 1 / length) : null;
};

const gust = (wind: Vec2, direction: Vec2, strength: number): Vec2 => {
  const push = scale(direction, strength * WIND_PER_IMPULSE);
  return clampLength({ x: wind.x + push.x, z: wind.z + push.z }, MAX_WIND);
};

export const applyImpulse = (
  state: ShakeState,
  { strength, direction }: Impulse,
): ShakeState => {
  const energy = addImpulse(state.energy, strength);
  const unit = direction === null ? null : unitOrNull(direction);
  if (unit === null || strength <= 0) return { ...state, energy };
  return { energy, direction: unit, wind: gust(state.wind, unit, strength) };
};

const decayWind = (wind: Vec2, deltaSeconds: number): Vec2 => {
  const factor = 0.5 ** (Math.max(0, deltaSeconds) / WIND_HALF_LIFE_SECONDS);
  const next = scale(wind, factor);
  return lengthOf(next) < WIND_EPSILON ? NO_WIND : next;
};

// Energy and wind drain; once calm, the shake forgets its direction.
export const decayShake = (
  state: ShakeState,
  deltaSeconds: number,
): ShakeState => {
  const energy = decayEnergy(state.energy, deltaSeconds);
  return {
    energy,
    direction: energy === 0 ? null : state.direction,
    wind: decayWind(state.wind, deltaSeconds),
  };
};
