import {
  BURY_CALM_SECONDS,
  FALL_ANGLE,
  GET_UP_CALM_SECONDS,
  SETTLED_ANGLE,
  SHAKE_OFF_SECONDS,
  WOBBLE_ANGLE,
} from './config';

// Pure Santa states: standing still, rocking on his spring, lying down,
// getting back up, snowed in after a long calm, or hopping out of it.
export type SantaState =
  'idle' | 'wobble' | 'fallen' | 'rising' | 'buried' | 'shakeOff';

export interface SantaInput {
  // Total tilt from upright (rad).
  tilt: number;
  // How fast the tilt grows (rad/s); negative while he swings back up.
  tiltRate: number;
  // Shake energy in [0, 1].
  energy: number;
  // Seconds since the energy last was above 0.
  calmSeconds: number;
  // Seconds spent in the current state.
  stateSeconds: number;
}

// Falling needs the tilt past FALL_ANGLE *and* still growing, so Santa
// swinging back up from the ground doesn't fall again on the way.
const isFalling = ({ tilt, tiltRate }: SantaInput): boolean =>
  tilt > FALL_ANGLE && tiltRate > 0;

const isSettled = ({ tilt, energy }: SantaInput): boolean =>
  tilt < SETTLED_ANGLE && energy === 0;

// Snowed in he can't fall: any shake makes him hop out, and he lands
// before the shake can topple him.
const nextSnowedState = (
  state: 'buried' | 'shakeOff',
  { energy, stateSeconds }: SantaInput,
): SantaState => {
  if (state === 'buried') return energy > 0 ? 'shakeOff' : 'buried';
  return stateSeconds >= SHAKE_OFF_SECONDS ? 'wobble' : 'shakeOff';
};

const nextIdleState = (input: SantaInput): SantaState => {
  if (input.calmSeconds >= BURY_CALM_SECONDS) return 'buried';
  return input.tilt > WOBBLE_ANGLE ? 'wobble' : 'idle';
};

export const nextSantaState = (
  state: SantaState,
  input: SantaInput,
): SantaState => {
  if (state === 'buried' || state === 'shakeOff')
    return nextSnowedState(state, input);
  if (state === 'fallen')
    return input.calmSeconds >= GET_UP_CALM_SECONDS ? 'rising' : 'fallen';
  if (isFalling(input)) return 'fallen';
  if (state === 'rising')
    return input.tilt < WOBBLE_ANGLE ? 'wobble' : 'rising';
  if (state === 'idle') return nextIdleState(input);
  return isSettled(input) ? 'idle' : 'wobble';
};

// Calm time: grows while nobody shakes, back to 0 at any energy.
export const stepCalm = (
  calmSeconds: number,
  energy: number,
  deltaSeconds: number,
): number => (energy > 0 ? 0 : calmSeconds + Math.max(0, deltaSeconds));
