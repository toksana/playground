import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { moundProfile } from './moundProfile';
import type { MoundShape } from './moundProfile';

const SAMPLES = 100;

const randomShape = (): MoundShape => {
  const topRadius = faker.number.float({ min: 0.01, max: 0.5 });
  return {
    topRadius,
    baseRadius: topRadius + faker.number.float({ min: 0.01, max: 0.5 }),
    height: faker.number.float({ min: 0.01, max: 0.5 }),
  };
};
const randomSegments = () => faker.number.int({ min: 1, max: 32 });

const cases = () =>
  Array.from({ length: SAMPLES }, () => ({
    shape: randomShape(),
    segments: randomSegments(),
  }));

describe('moundProfile', () => {
  it('starts on the floor at the base radius and ends on the axis on top', () => {
    // Arrange
    const shape = randomShape();

    // Act
    const points = moundProfile(shape, randomSegments());

    // Assert
    expect(points[0]?.r).toBeCloseTo(shape.baseRadius, 9);
    expect(points[0]?.y).toBe(0);
    expect(points.at(-1)).toEqual({ r: 0, y: shape.height });
  });

  it('climbs and narrows from bottom to top, inside its bounds', () => {
    // Arrange
    const all = cases();

    // Act
    const wrong = all.filter(({ shape, segments }) => {
      const points = moundProfile(shape, segments);
      return points.some(
        (p, i) =>
          p.y < 0 ||
          p.y > shape.height + 1e-12 ||
          p.r > shape.baseRadius + 1e-12 ||
          (i > 0 && (p.y < points[i - 1].y || p.r > points[i - 1].r)),
      );
    });

    // Assert
    expect(wrong).toEqual([]);
  });

  it('has segments + 2 points: the flank and the top centre', () => {
    // Arrange
    const segments = randomSegments();

    // Act
    const points = moundProfile(randomShape(), segments);

    // Assert
    expect(points).toHaveLength(segments + 2);
  });

  it('bulges out: the flank lies outside the straight slope', () => {
    // Arrange
    const all = cases();

    // Act
    const inside = all.filter(({ shape, segments }) =>
      moundProfile(shape, segments)
        .slice(1, segments)
        .some((p) => {
          const slopeR =
            shape.baseRadius -
            ((shape.baseRadius - shape.topRadius) * p.y) / shape.height;
          return p.r < slopeR - 1e-12;
        }),
    );

    // Assert
    expect(inside).toEqual([]);
  });
});
