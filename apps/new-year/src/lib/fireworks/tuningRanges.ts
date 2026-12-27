import type { FireworkConfig } from './config';

export interface TuningRange {
  name: keyof FireworkConfig;
  min: number;
  max: number;
  step: number;
}

// Slider bounds for the ?debug panel, in the order of the plan's
// "if it doesn't read" list first: size, spread, hold, depth.
export const TUNING_RANGES: readonly TuningRange[] = [
  { name: 'sparkSize', min: 0.005, max: 0.15, step: 0.005 },
  { name: 'streak', min: 0, max: 3, step: 0.1 },
  { name: 'maxStreak', min: 1, max: 15, step: 0.5 },
  { name: 'sparkBrightness', min: 0.02, max: 2, step: 0.01 },
  { name: 'lineSpread', min: 0, max: 0.4, step: 0.01 },
  { name: 'holdSeconds', min: 0.2, max: 3, step: 0.1 },
  { name: 'depthSpread', min: 0, max: 1.5, step: 0.05 },
  { name: 'ascentSeconds', min: 0.3, max: 3, step: 0.1 },
  { name: 'burstSeconds', min: 0.2, max: 2, step: 0.05 },
  { name: 'decaySeconds', min: 0.5, max: 5, step: 0.1 },
  { name: 'decayStagger', min: 0, max: 1.5, step: 0.05 },
  { name: 'fadeInSeconds', min: 0, max: 1.5, step: 0.02 },
  { name: 'springStiffness', min: 5, max: 200, step: 5 },
  { name: 'dampingRatio', min: 0.1, max: 2, step: 0.05 },
  { name: 'burstSpeed', min: 0, max: 20, step: 0.5 },
  { name: 'freeShare', min: 0, max: 0.6, step: 0.05 },
  { name: 'freeSeconds', min: 0.3, max: 4, step: 0.1 },
  { name: 'gravity', min: -8, max: 0, step: 0.1 },
  { name: 'windX', min: -2, max: 2, step: 0.05 },
  { name: 'airDrag', min: 0, max: 5, step: 0.1 },
  { name: 'turbulence', min: 0, max: 15, step: 0.5 },
  { name: 'turbulenceScale', min: 0.1, max: 4, step: 0.1 },
  { name: 'flickerAmount', min: 0, max: 1, step: 0.05 },
  { name: 'flickerHz', min: 0, max: 20, step: 0.5 },
  { name: 'bloomStrength', min: 0, max: 3, step: 0.05 },
  { name: 'bloomRadius', min: 0, max: 1, step: 0.05 },
  { name: 'bloomThreshold', min: 0, max: 2, step: 0.05 },
  { name: 'tapRadius', min: 0.05, max: 1, step: 0.05 },
];
