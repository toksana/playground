import {
  SNOW_COVER_FILL_SECONDS,
  SNOW_COVER_SHAKE_OFF_PER_SECOND,
} from './config';
import type { SantaState } from './santaMachine';

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

// Snow on Santa in [0, 1]: it settles while the globe is calm, a shake
// knocks it off as hard as it shakes, and falling over or shaking himself
// off clears it at once.
export const stepSnowCover = (
  cover: number,
  energy: number,
  state: SantaState,
  deltaSeconds: number,
): number => {
  if (state === 'fallen' || state === 'shakeOff') return 0;
  const dt = Math.max(0, deltaSeconds);
  const change =
    energy > 0
      ? -dt * energy * SNOW_COVER_SHAKE_OFF_PER_SECOND
      : dt / SNOW_COVER_FILL_SECONDS;
  return clamp01(cover + change);
};
