import { describe, expect, it } from 'vitest';
import { boundsOf } from './normalize';
import { HEART_PRESET, PRESETS, TREE_PRESET, YEAR_PRESET } from './presets';

const xsOf = (points: readonly { x: number }[]) => points.map((p) => p.x);

describe('PRESETS', () => {
  it('keeps every preset point on the pad', () => {
    const points = PRESETS.flatMap((preset) => preset.strokes.flat());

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
    const { strokes } = YEAR_PRESET;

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
    const xs = xsOf(YEAR_PRESET.strokes.flat());

    expect((Math.min(...xs) + Math.max(...xs)) / 2).toBeCloseTo(0.5);
  });
});

describe.each([HEART_PRESET, TREE_PRESET])('$label preset', ({ strokes }) => {
  it('is one closed outline', () => {
    const [outline] = strokes;

    const [first, last] = [outline[0], outline[outline.length - 1]];

    expect(strokes).toHaveLength(1);
    expect(last.x).toBeCloseTo(first.x);
    expect(last.y).toBeCloseTo(first.y);
  });

  it('is centred on the pad', () => {
    const { minX, minY, maxX, maxY } = boundsOf(strokes);

    expect((minX + maxX) / 2).toBeCloseTo(0.5);
    expect((minY + maxY) / 2).toBeCloseTo(0.5);
  });

  it('mirrors itself around the vertical axis', () => {
    const [outline] = strokes;

    const mirrored = outline.toReversed().map((p) => ({ x: 1 - p.x, y: p.y }));

    outline.forEach((p, i) => {
      expect(p.x).toBeCloseTo(mirrored[i].x);
      expect(p.y).toBeCloseTo(mirrored[i].y);
    });
  });
});
