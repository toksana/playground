// The spark count that `sparkBrightness` is tuned for: the 'low' preset.
export const REFERENCE_COUNT = 60_000;

// Sparks add up where they overlap, so the light of the whole drawing grows
// with their number. Dimming each one keeps it the same on every preset.
export const brightnessFor = (count: number, base: number): number =>
  count > 0 ? (base * REFERENCE_COUNT) / count : 0;
