// Shake energy in [0, 1]: impulses add to it, time drains it exponentially.
// One number drives the snow swirl now; slice 9 feeds it from DeviceMotion
// and drag as well as Space.

export const MAX_ENERGY = 1;

// Energy halves every this many seconds once shaking stops.
export const ENERGY_HALF_LIFE_SECONDS = 0.6;

// Below this the globe counts as calm, so decay ends at an exact 0.
export const ENERGY_EPSILON = 0.001;

// One Space press.
export const KEY_IMPULSE = 0.45;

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
