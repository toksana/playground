import { MOUND_COLLAPSE_SECONDS, MOUND_RISE_SECONDS } from './config';
import type { SantaState } from './santaMachine';

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

// Height of the snow mound around him in [0, 1]: it slowly grows while
// he is buried and drops away fast in any other state.
export const stepMound = (
  mound: number,
  state: SantaState,
  deltaSeconds: number,
): number => {
  const dt = Math.max(0, deltaSeconds);
  const change =
    state === 'buried' ? dt / MOUND_RISE_SECONDS : -dt / MOUND_COLLAPSE_SECONDS;
  return clamp01(mound + change);
};
