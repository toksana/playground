import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { fitFontSize } from './plaqueText';

const SAMPLES = 200;
const EPSILON = 1e-9;

const randomCase = () => ({
  widthAtOnePx: faker.number.float({ min: 0.5, max: 20 }),
  maxWidth: faker.number.float({ min: 10, max: 2000 }),
  maxSize: faker.number.float({ min: 4, max: 200 }),
});

const samples = <T>(make: () => T): T[] =>
  Array.from({ length: SAMPLES }, make);

describe('fitFontSize', () => {
  it('never makes the line wider than the space', () => {
    // Arrange
    const cases = samples(randomCase);

    // Act
    const widths = cases.map((c) => ({
      width:
        c.widthAtOnePx * fitFontSize(c.widthAtOnePx, c.maxWidth, c.maxSize),
      maxWidth: c.maxWidth,
    }));

    // Assert
    widths.forEach(({ width, maxWidth }) =>
      expect(width).toBeLessThanOrEqual(maxWidth + EPSILON),
    );
  });

  it('never goes above the largest size', () => {
    // Arrange
    const cases = samples(randomCase);

    // Act
    const sizes = cases.map((c) => ({
      size: fitFontSize(c.widthAtOnePx, c.maxWidth, c.maxSize),
      maxSize: c.maxSize,
    }));

    // Assert
    sizes.forEach(({ size, maxSize }) =>
      expect(size).toBeLessThanOrEqual(maxSize),
    );
  });

  it('fills the width exactly when the largest size is too big', () => {
    // Arrange
    const { widthAtOnePx, maxWidth } = randomCase();
    const maxSize = (maxWidth / widthAtOnePx) * 2;

    // Act
    const size = fitFontSize(widthAtOnePx, maxWidth, maxSize);

    // Assert
    expect(size * widthAtOnePx).toBeCloseTo(maxWidth);
  });

  it('gives 0 for empty text', () => {
    // Arrange
    const { maxWidth, maxSize } = randomCase();

    // Act
    const size = fitFontSize(0, maxWidth, maxSize);

    // Assert
    expect(size).toBe(0);
  });
});
