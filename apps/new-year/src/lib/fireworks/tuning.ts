import { FIREWORK_CONFIG } from './config';
import type { FireworkConfig } from './config';

// The live values the scene reads every frame. Mutable on purpose: the
// ?debug panel edits it in place, so tuning never goes through React.
export const tuning: FireworkConfig = { ...FIREWORK_CONFIG };

export const resetTuning = (): void => {
  Object.assign(tuning, FIREWORK_CONFIG);
};
