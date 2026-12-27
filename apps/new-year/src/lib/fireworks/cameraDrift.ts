import type { Point } from '@/lib/drawing/types';

// Largest sideways and vertical shift, world units, and the periods of the
// two swings. Unequal periods, so the path does not visibly repeat.
export const DRIFT_X = 0.45;
export const DRIFT_Y = 0.2;
const PERIOD_X = 17;
const PERIOD_Y = 23;

const swing = (t: number, period: number): number =>
  Math.sin((2 * Math.PI * t) / period);

// Camera shift off the axis after `t` seconds: a slow handheld sway.
export const driftAt = (t: number): Point => ({
  x: DRIFT_X * swing(t, PERIOD_X),
  y: DRIFT_Y * swing(t, PERIOD_Y),
});
