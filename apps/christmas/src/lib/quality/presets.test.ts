import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import {
  autoDowngradeOf,
  COARSE_POINTER_MAX_DPR,
  maxDprFor,
  parseQualityLevel,
  QUALITY_LEVELS,
  QUALITY_PRESETS,
} from './presets';

describe('QUALITY_PRESETS', () => {
  it('keys every preset by its own level', () => {
    QUALITY_LEVELS.forEach((level) => {
      const preset = QUALITY_PRESETS[level];

      expect(preset.level).toBe(level);
    });
  });

  it('never gets more expensive when going down the levels', () => {
    QUALITY_LEVELS.slice(1).forEach((level, index) => {
      const lower = QUALITY_PRESETS[level];
      const higher = QUALITY_PRESETS[QUALITY_LEVELS[index]];

      expect(lower.particleCount).toBeLessThan(higher.particleCount);
      expect(lower.maxDpr).toBeLessThanOrEqual(higher.maxDpr);
      expect(lower.heightmapSize ?? 0).toBeLessThanOrEqual(
        higher.heightmapSize ?? 0,
      );
    });
  });

  it('uses the WebGL backend only for the fallback, which has no heightmap', () => {
    const webGlLevels = QUALITY_LEVELS.filter(
      (level) => QUALITY_PRESETS[level].forceWebGL,
    );

    expect(webGlLevels).toEqual(['fallback']);
    expect(QUALITY_PRESETS.fallback.heightmapSize).toBeNull();
  });

  it('uses power-of-two heightmaps so cells map to shifts', () => {
    QUALITY_LEVELS.forEach((level) => {
      const size = QUALITY_PRESETS[level].heightmapSize;

      if (size !== null) expect(Math.log2(size) % 1).toBe(0);
    });
  });
});

describe('autoDowngradeOf', () => {
  it('steps down without switching the backend', () => {
    QUALITY_LEVELS.forEach((level) => {
      const next = autoDowngradeOf(level);

      if (next !== null) {
        expect(QUALITY_LEVELS.indexOf(next)).toBeGreaterThan(
          QUALITY_LEVELS.indexOf(level),
        );
        expect(QUALITY_PRESETS[next].forceWebGL).toBe(
          QUALITY_PRESETS[level].forceWebGL,
        );
      }
    });
  });

  it('downgrades high to low and stops there', () => {
    const fromHigh = autoDowngradeOf('high');

    const fromLow = autoDowngradeOf('low');
    const fromFallback = autoDowngradeOf('fallback');

    expect(fromHigh).toBe('low');
    expect(fromLow).toBeNull();
    expect(fromFallback).toBeNull();
  });
});

describe('maxDprFor', () => {
  it('caps coarse pointers and never raises the preset limit', () => {
    QUALITY_LEVELS.forEach((level) => {
      const preset = QUALITY_PRESETS[level];

      const fine = maxDprFor(preset, false);
      const coarse = maxDprFor(preset, true);

      expect(fine).toBe(preset.maxDpr);
      expect(coarse).toBeLessThanOrEqual(COARSE_POINTER_MAX_DPR);
      expect(coarse).toBeLessThanOrEqual(fine);
    });
  });
});

describe('parseQualityLevel', () => {
  it('accepts every level regardless of case and padding', () => {
    QUALITY_LEVELS.forEach((level) => {
      const raw = ` ${level.toUpperCase()} `;

      const parsed = parseQualityLevel(raw);

      expect(parsed).toBe(level);
    });
  });

  it('rejects missing, empty and unknown values', () => {
    const unknown = faker.string.alpha({ length: { min: 9, max: 16 } });

    const results = [null, undefined, '', unknown].map(parseQualityLevel);

    expect(results).toEqual([null, null, null, null]);
  });
});
