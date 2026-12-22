import { describe, expect, it } from 'vitest';
import { PRESETS, YEAR_PRESET } from './presets';

const xsOf = (points: readonly { x: number }[]) => points.map((p) => p.x);

describe('PRESETS', () => {
  it('keeps every preset point on the pad', () => {
    const points = PRESETS.flatMap((preset) => preset.drawing.strokes.flat());

    points.forEach((p) => {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThanOrEqual(1);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThanOrEqual(1);
    });
  });

  it('gives every preset a unique id', () => {
    const ids = PRESETS.map((preset) => preset.id);

    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('YEAR_PRESET', () => {
  it('writes four digits left to right without overlap', () => {
    const { strokes } = YEAR_PRESET.drawing;

    const spans = strokes.map((s) => ({
      min: Math.min(...xsOf(s)),
      max: Math.max(...xsOf(s)),
    }));

    expect(strokes).toHaveLength(4);
    spans.slice(1).forEach((span, i) => {
      expect(span.min).toBeGreaterThan(spans[i].max);
    });
  });

  it('is centred on the pad', () => {
    const xs = xsOf(YEAR_PRESET.drawing.strokes.flat());

    expect((Math.min(...xs) + Math.max(...xs)) / 2).toBeCloseTo(0.5);
  });
});
