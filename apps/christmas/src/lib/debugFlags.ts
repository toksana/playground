import { parseQualityLevel } from './quality/presets';
import type { QualityLevel } from './quality/presets';

const QUALITY_PARAM = 'quality';

// ?quality=high|low|fallback pins the preset and disables auto downgrade.
export const readQualityParam = (search: string): QualityLevel | null =>
  parseQualityLevel(new URLSearchParams(search).get(QUALITY_PARAM));
