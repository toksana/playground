import { parseQualityLevel } from './quality/presets';
import type { QualityLevel } from './quality/presets';

const QUALITY_PARAM = 'quality';
const DEBUG_PARAM = 'debug';

// ?quality=high|low|fallback pins the preset and disables auto downgrade.
export const readQualityParam = (search: string): QualityLevel | null =>
  parseQualityLevel(new URLSearchParams(search).get(QUALITY_PARAM));

// ?debug (any value, or none) shows the quality badge and the HUD.
export const readDebugParam = (search: string): boolean =>
  new URLSearchParams(search).has(DEBUG_PARAM);
