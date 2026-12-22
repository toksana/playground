import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { sampleStrokes, TARGET_STRIDE } from './sampleStrokes';
import type { SampleOptions } from './sampleStrokes';
import { makePoint, makeStrokes } from './testFactories';
import type { Point, Stroke } from './types';

const EPS = 1e-4;
const RUNS = 30;

const random = () => faker.number.float({ min: 0, max: 1, fractionDigits: 6 });

const NO_JITTER: SampleOptions = { spread: 0, depth: 0, tapRadius: 0.1 };

const makeOptions = (): SampleOptions => ({
  spread: faker.number.float({ min: 0, max: 0.2 }),
  depth: faker.number.float({ min: 0, max: 0.5 }),
  tapRadius: faker.number.float({ min: 0.01, max: 0.3 }),
});

const makeCount = () => faker.number.int({ min: 1, max: 3000 });

const pointsOf = (targets: Float32Array) =>
  Array.from({ length: targets.length / TARGET_STRIDE }, (_, k) => ({
    x: targets[k * TARGET_STRIDE],
    y: targets[k * TARGET_STRIDE + 1],
    z: targets[k * TARGET_STRIDE + 2],
  }));

const distanceToSegment = (p: Point, a: Point, b: Point): number => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSq = dx * dx + dy * dy;
  const t =
    lengthSq === 0
      ? 0
      : Math.min(
          Math.max(((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSq, 0),
          1,
        );
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
};

const distanceToStrokes = (p: Point, strokes: readonly Stroke[]): number =>
  Math.min(
    ...strokes.flatMap((s) =>
      s.length === 1
        ? [Math.hypot(p.x - s[0].x, p.y - s[0].y)]
        : s.slice(1).map((b, i) => distanceToSegment(p, s[i], b)),
    ),
  );

describe('sampleStrokes', () => {
  it('returns exactly count finite targets for any drawing', () => {
    Array.from({ length: RUNS }).forEach(() => {
      const count = makeCount();

      const targets = sampleStrokes(
        makeStrokes(),
        count,
        makeOptions(),
        random,
      );

      expect(targets.length).toBe(count * TARGET_STRIDE);
      expect(targets.every(Number.isFinite)).toBe(true);
    });
  });

  it('returns nothing for a count of zero', () => {
    const targets = sampleStrokes(makeStrokes(), 0, makeOptions(), random);

    expect(targets.length).toBe(0);
  });

  it('keeps an empty drawing at the origin without NaN', () => {
    const count = makeCount();

    const targets = sampleStrokes([[], []], count, makeOptions(), random);

    expect(targets.length).toBe(count * TARGET_STRIDE);
    expect(targets.every((v) => v === 0)).toBe(true);
  });

  it('keeps every target within spread of the lines and depth of z = 0', () => {
    Array.from({ length: RUNS }).forEach(() => {
      // Multi-point strokes only: taps are checked separately.
      const strokes = makeStrokes().map((s) => [...s, makePoint()]);
      const options = makeOptions();

      const targets = sampleStrokes(strokes, makeCount(), options, random);

      pointsOf(targets).forEach((p) => {
        expect(distanceToStrokes(p, strokes)).toBeLessThanOrEqual(
          options.spread + EPS,
        );
        expect(Math.abs(p.z)).toBeLessThanOrEqual(options.depth + EPS);
      });
    });
  });

  it('spaces targets evenly along a straight line', () => {
    const length = faker.number.float({ min: 1, max: 10 });
    const count = faker.number.int({ min: 2, max: 500 });
    const line: Stroke = [
      { x: 0, y: 0 },
      { x: length, y: 0 },
    ];

    const xs = pointsOf(sampleStrokes([line], count, NO_JITTER, random)).map(
      (p) => p.x,
    );

    const gaps = xs.slice(1).map((x, i) => x - xs[i]);
    gaps.forEach((gap) => expect(gap).toBeCloseTo(length / count));
    expect(xs[0]).toBeCloseTo(length / count / 2);
  });

  it('offsets targets across the line, never along it', () => {
    const count = faker.number.int({ min: 50, max: 500 });
    const spread = faker.number.float({ min: 0.05, max: 0.5 });
    const line: Stroke = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
    ];

    const points = pointsOf(
      sampleStrokes([line], count, { ...NO_JITTER, spread }, random),
    );

    points.forEach((p, k) => {
      expect(p.x).toBeCloseTo(((k + 0.5) * 10) / count);
      expect(Math.abs(p.y)).toBeLessThanOrEqual(spread + EPS);
    });
    expect(points.some((p) => Math.abs(p.y) > EPS)).toBe(true);
  });

  it('gives each stroke a share of targets proportional to its length', () => {
    const count = faker.number.int({ min: 400, max: 4000 });
    const short: Stroke = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ];
    const long: Stroke = [
      { x: 0, y: 10 },
      { x: 3, y: 10 },
    ];

    const points = pointsOf(
      sampleStrokes([short, long], count, NO_JITTER, random),
    );

    const onShort = points.filter((p) => p.y < 5).length;
    expect(Math.abs(onShort - count / 4)).toBeLessThanOrEqual(1);
  });

  it('turns a tap into a small circle around it', () => {
    const tap = makePoint();
    const tapRadius = faker.number.float({ min: 0.05, max: 0.5 });
    const options = { ...NO_JITTER, tapRadius };

    const points = pointsOf(
      sampleStrokes([[tap, tap]], makeCount(), options, random),
    );

    points.forEach((p) => {
      const radius = Math.hypot(p.x - tap.x, p.y - tap.y);
      // The circle is a polygon: its sides sit a little inside the radius.
      expect(radius).toBeLessThanOrEqual(tapRadius + EPS);
      expect(radius).toBeGreaterThan(tapRadius * 0.99);
    });
  });

  it('puts every target on the tap when the tap radius is zero', () => {
    const tap = makePoint();
    const options = { ...NO_JITTER, tapRadius: 0 };

    const points = pointsOf(
      sampleStrokes([[tap]], makeCount(), options, random),
    );

    points.forEach((p) => {
      expect(p.x).toBeCloseTo(tap.x);
      expect(p.y).toBeCloseTo(tap.y);
    });
  });
});
