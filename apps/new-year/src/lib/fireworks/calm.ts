import type { FireworkConfig } from './config';

const CALM_FADE_SECONDS = 0.8;

// prefers-reduced-motion: the same drawing without anything flying. It fades
// in where it stands, holds, and fades out; no rocket, swirls or flicker.
export const calmConfig = (c: FireworkConfig): FireworkConfig => ({
  ...c,
  ascentSeconds: 0,
  burstSeconds: CALM_FADE_SECONDS,
  fadeInSeconds: CALM_FADE_SECONDS,
  decayStagger: 0,
  burstSpeed: 0,
  freeShare: 0,
  gravity: 0,
  windX: 0,
  turbulence: 0,
  streak: 0,
  flickerAmount: 0,
});
