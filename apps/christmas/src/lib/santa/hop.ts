import {
  HOP_GRAVITY,
  HOP_SPEED,
  SHAKE_OFF_SECONDS,
  SHIVER_ANGLE,
  SHIVER_FREQUENCY_HZ,
} from './config';

// Height of the feet over the floor (world units) and its rate.
export interface Hop {
  y: number;
  vy: number;
}

export const HOP_AT_REST: Hop = { y: 0, vy: 0 };

export const startHop = (): Hop => ({ y: 0, vy: HOP_SPEED });

// Exact ballistic step; the floor stops him, so he lands at rest.
export const stepHop = ({ y, vy }: Hop, deltaSeconds: number): Hop => {
  const dt = Math.max(0, deltaSeconds);
  const nextY = y + vy * dt - (HOP_GRAVITY * dt * dt) / 2;
  if (nextY <= 0) return HOP_AT_REST;
  return { y: nextY, vy: vy - HOP_GRAVITY * dt };
};

// Turn about his own axis (rad) `seconds` into shaking off: a sine whose
// amplitude fades linearly to 0 at SHAKE_OFF_SECONDS.
export const shiverAngle = (seconds: number): number => {
  if (seconds <= 0 || seconds >= SHAKE_OFF_SECONDS) return 0;
  const fade = 1 - seconds / SHAKE_OFF_SECONDS;
  return (
    SHIVER_ANGLE * fade * Math.sin(2 * Math.PI * SHIVER_FREQUENCY_HZ * seconds)
  );
};
