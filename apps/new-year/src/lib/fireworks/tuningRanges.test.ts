import { describe, expect, it } from 'vitest';
import { FIREWORK_CONFIG } from './config';
import { TUNING_RANGES } from './tuningRanges';

describe('TUNING_RANGES', () => {
  it('covers every tunable number exactly once', () => {
    const keys = TUNING_RANGES.map((range) => range.name);

    expect([...keys].sort()).toEqual(Object.keys(FIREWORK_CONFIG).sort());
  });

  it('starts every slider inside its range', () => {
    TUNING_RANGES.forEach(({ name, min, max, step }) => {
      expect(min).toBeLessThan(max);
      expect(step).toBeGreaterThan(0);
      expect(FIREWORK_CONFIG[name]).toBeGreaterThanOrEqual(min);
      expect(FIREWORK_CONFIG[name]).toBeLessThanOrEqual(max);
    });
  });
});
