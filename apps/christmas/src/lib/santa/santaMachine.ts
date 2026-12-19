import {
  FALL_ANGLE,
  GET_UP_CALM_SECONDS,
  SETTLED_ANGLE,
  WOBBLE_ANGLE,
} from './config';

// Pure Santa states: standing still, rocking on his spring, lying down,
// or getting back up from the snow.
export type SantaState = 'idle' | 'wobble' | 'fallen' | 'rising';

export interface SantaInput {
  // Total tilt from upright (rad).
  tilt: number;
  // How fast the tilt grows (rad/s); negative while he swings back up.
  tiltRate: number;
  // Shake energy in [0, 1].
  energy: number;
  // Seconds since the energy last was above 0.
  calmSeconds: number;
}

// Falling needs the tilt past FALL_ANGLE *and* still growing, so Santa
// swinging back up from the ground doesn't fall again on the way.
const isFalling = ({ tilt, tiltRate }: SantaInput): boolean =>
  tilt > FALL_ANGLE && tiltRate > 0;

const isSettled = ({ tilt, energy }: SantaInput): boolean =>
  tilt < SETTLED_ANGLE && energy === 0;

export const nextSantaState = (
  state: SantaState,
  input: SantaInput,
): SantaState => {
  if (state === 'fallen')
    return input.calmSeconds >= GET_UP_CALM_SECONDS ? 'rising' : 'fallen';
  if (isFalling(input)) return 'fallen';
  if (state === 'rising')
    return input.tilt < WOBBLE_ANGLE ? 'wobble' : 'rising';
  if (state === 'idle') return input.tilt > WOBBLE_ANGLE ? 'wobble' : 'idle';
  return isSettled(input) ? 'idle' : 'wobble';
};

// Calm time: grows while nobody shakes, back to 0 at any energy.
export const stepCalm = (
  calmSeconds: number,
  energy: number,
  deltaSeconds: number,
): number => (energy > 0 ? 0 : calmSeconds + Math.max(0, deltaSeconds));
