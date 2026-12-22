import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { normalize } from './normalize';
import { makeFrame, makePoint, makeStrokes } from './testFactories';
import type { Point, Stroke } from './types';

// Float slack for comparisons after scaling.
const EPS = 1e-9;

const RUNS = 50;

const extentOf = (strokes: readonly Stroke[]) => {
  const points = strokes.flat();
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  return {
    width: Math.max(...xs) - Math.min(...xs),
    height: Math.max(...ys) - Math.min(...ys),
    midX: (Math.max(...xs) + Math.min(...xs)) / 2,
    midY: (Math.max(...ys) + Math.min(...ys)) / 2,
  };
};

describe('normalize', () => {
  it('returns nothing for an empty drawing', () => {
    const frame = makeFrame();

    const result = normalize([[], []], frame);

    expect(result).toEqual([]);
  });

  it('puts a single tap at the frame centre', () => {
    const frame = makeFrame();

    const [[point]] = normalize([[makePoint()]], frame);

    expect(point.x).toBeCloseTo(frame.center.x);
    expect(point.y).toBeCloseTo(frame.center.y);
  });

  it('fits a horizontal line to the frame width unless maxScale caps it', () => {
    const frame = makeFrame();
    const y = faker.number.float({ min: 0, max: 1 });
    const line: Stroke = [
      { x: 0.2, y },
      { x: 0.7, y },
    ];

    const [[a, b]] = normalize([line], frame);

    const expected = Math.min(2 * frame.halfWidth, 0.5 * frame.maxScale);
    expect(b.x - a.x).toBeCloseTo(expected);
    expect(a.y).toBeCloseTo(frame.center.y);
    expect(b.y).toBeCloseTo(frame.center.y);
  });

  it('flips y: lower on the pad is lower in the sky', () => {
    const frame = makeFrame();
    const top: Point = { x: 0.5, y: 0.1 };
    const bottom: Point = { x: 0.5, y: 0.9 };

    const [[skyTop, skyBottom]] = normalize([[top, bottom]], frame);

    expect(skyTop.y).toBeGreaterThan(skyBottom.y);
  });

  it('keeps every point inside the frame and the drawing centred', () => {
    Array.from({ length: RUNS }).forEach(() => {
      const frame = makeFrame();

      const result = normalize(makeStrokes(), frame);

      const { center, halfWidth, halfHeight } = frame;
      result.flat().forEach((p) => {
        expect(Math.abs(p.x - center.x)).toBeLessThanOrEqual(halfWidth + EPS);
        expect(Math.abs(p.y - center.y)).toBeLessThanOrEqual(halfHeight + EPS);
      });
      const extent = extentOf(result);
      expect(extent.midX).toBeCloseTo(center.x);
      expect(extent.midY).toBeCloseTo(center.y);
    });
  });

  it('keeps the proportions of a wide drawing and fills the frame width', () => {
    const frame = {
      ...makeFrame(),
      halfWidth: 3,
      halfHeight: 3,
      maxScale: 100,
    };
    const wide: Stroke[] = [
      [
        { x: 0, y: 0.4 },
        { x: 1, y: 0.4 },
      ],
      [
        { x: 0.5, y: 0.4 },
        { x: 0.5, y: 0.6 },
      ],
    ];

    const result = normalize(wide, frame);

    const extent = extentOf(result);
    expect(extent.width).toBeCloseTo(6);
    expect(extent.width / extent.height).toBeCloseTo(1 / 0.2);
  });

  it('never scales beyond maxScale and never returns NaN', () => {
    Array.from({ length: RUNS }).forEach(() => {
      const frame = makeFrame();
      const strokes = makeStrokes();

      const result = normalize(strokes, frame);

      const before = extentOf(strokes);
      const after = extentOf(result);
      expect(after.width).toBeLessThanOrEqual(
        before.width * frame.maxScale + EPS,
      );
      expect(after.height).toBeLessThanOrEqual(
        before.height * frame.maxScale + EPS,
      );
      result.flat().forEach((p) => {
        expect(Number.isFinite(p.x)).toBe(true);
        expect(Number.isFinite(p.y)).toBe(true);
      });
    });
  });
});
