import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { FLOOR_RADIUS } from '@/lib/snow/config';
import { BASE_PROFILE, coveCurve, coveRadiusAt } from './baseProfile';
import {
  BASE_BOTTOM_Y,
  BASE_FOOT_RADIUS,
  BASE_TOP_Y,
  GLASS_CUT_RADIUS,
} from './config';

const SAMPLES = 100;
// The collar may overlap the snow disc by at most this share of its radius.
const MAX_COLLAR_OVERLAP = 0.1;

const pairs = <T>(items: readonly T[]): [T, T][] =>
  items.slice(1).map((item, i) => [items[i], item]);

describe('BASE_PROFILE', () => {
  it('never goes down from bottom to top', () => {
    // Arrange
    const steps = pairs(BASE_PROFILE);

    // Act
    const rises = steps.map(([a, b]) => b.y - a.y);

    // Assert
    expect(Math.min(...rises)).toBeGreaterThanOrEqual(0);
  });

  it('starts on the axis at the bottom, so the underside is closed', () => {
    // Arrange
    const first = BASE_PROFILE[0];

    // Act
    const { r, y } = first;

    // Assert
    expect(r).toBe(0);
    expect(y).toBe(BASE_BOTTOM_Y);
  });

  it('ends on the collar top, just over the snow disc edge', () => {
    // Arrange
    const last = BASE_PROFILE.at(-1);

    // Act
    const { r, y } = last ?? { r: Infinity, y: NaN };

    // Assert
    expect(y).toBe(BASE_TOP_Y);
    expect(r).toBeLessThan(FLOOR_RADIUS);
    expect(r).toBeGreaterThan(FLOOR_RADIUS * (1 - MAX_COLLAR_OVERLAP));
  });

  it('reaches past the glass on the collar top', () => {
    // Arrange
    const top = BASE_PROFILE.filter((p) => p.y === BASE_TOP_Y);

    // Act
    const rim = Math.max(...top.map((p) => p.r));

    // Assert
    expect(rim).toBeGreaterThan(GLASS_CUT_RADIUS);
  });

  it('is widest at the foot and never crosses the axis', () => {
    // Arrange
    const radii = BASE_PROFILE.map((p) => p.r);

    // Act
    const [widest, narrowest] = [Math.max(...radii), Math.min(...radii)];

    // Assert
    expect(widest).toBe(BASE_FOOT_RADIUS);
    expect(narrowest).toBeGreaterThanOrEqual(0);
  });
});

const randomEnds = () => {
  const from = {
    r: faker.number.float({ min: 0.5, max: 2 }),
    y: faker.number.float({ min: -2, max: 0 }),
  };
  const to = {
    r: from.r - faker.number.float({ min: 0.01, max: 0.4 }),
    y: from.y + faker.number.float({ min: 0.01, max: 1 }),
  };
  return { from, to, segments: faker.number.int({ min: 2, max: 32 }) };
};

describe('coveCurve', () => {
  it('runs from end to end, rising and narrowing monotonically', () => {
    // Arrange
    const cases = Array.from({ length: SAMPLES }, randomEnds);

    // Act
    const curves = cases.map(({ from, to, segments }) => ({
      from,
      to,
      points: coveCurve(from, to, segments),
    }));

    // Assert
    curves.forEach(({ from, to, points }) => {
      expect(points[0].r).toBeCloseTo(from.r);
      expect(points[0].y).toBeCloseTo(from.y);
      expect(points.at(-1)?.r).toBeCloseTo(to.r);
      expect(points.at(-1)?.y).toBeCloseTo(to.y);
      pairs(points).forEach(([a, b]) => {
        expect(b.y).toBeGreaterThanOrEqual(a.y);
        expect(b.r).toBeLessThanOrEqual(a.r);
      });
    });
  });

  it('is concave: every point is scooped in, below the straight chord', () => {
    // Arrange
    const cases = Array.from({ length: SAMPLES }, randomEnds);

    // Act
    // Signed side of each point against the chord from→to; > 0 = the side
    // towards the axis and the bottom.
    const sides = cases.flatMap(({ from, to, segments }) =>
      coveCurve(from, to, segments)
        .slice(1, -1)
        .map(
          (p) =>
            (to.r - from.r) * (p.y - from.y) - (to.y - from.y) * (p.r - from.r),
        ),
    );

    // Assert
    expect(Math.min(...sides)).toBeGreaterThan(0);
  });

  it('returns segments + 1 points', () => {
    // Arrange
    const { from, to, segments } = randomEnds();

    // Act
    const points = coveCurve(from, to, segments);

    // Assert
    expect(points).toHaveLength(segments + 1);
  });
});

describe('coveRadiusAt', () => {
  it('matches every point of the curve at its height', () => {
    // Arrange
    const cases = Array.from({ length: SAMPLES }, randomEnds);

    // Act
    const pairsOfRadii = cases.flatMap(({ from, to, segments }) =>
      coveCurve(from, to, segments).map((p) => ({
        expected: p.r,
        actual: coveRadiusAt(from, to, p.y),
      })),
    );

    // Assert
    pairsOfRadii.forEach(({ expected, actual }) =>
      expect(actual).toBeCloseTo(expected),
    );
  });

  it('clamps to the end radii outside the cove', () => {
    // Arrange
    const { from, to } = randomEnds();
    const beyond = faker.number.float({ min: 0.01, max: 1 });

    // Act
    const [below, above] = [
      coveRadiusAt(from, to, from.y - beyond),
      coveRadiusAt(from, to, to.y + beyond),
    ];

    // Assert
    expect(below).toBeCloseTo(from.r);
    expect(above).toBeCloseTo(to.r);
  });
});
