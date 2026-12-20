import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { DEFAULT_HAT_COLOR, HAT_COLORS, hatColorOf } from './palette';

describe('hatColorOf', () => {
  it('returns the palette colour for every index in range', () => {
    // Arrange
    const indices = HAT_COLORS.map((_, i) => i);

    // Act
    const colors = indices.map(hatColorOf);

    // Assert
    expect(colors).toEqual([...HAT_COLORS]);
  });

  it('falls back to the default for indices outside the palette', () => {
    // Arrange
    const outside = [
      -1,
      HAT_COLORS.length,
      faker.number.int({ min: HAT_COLORS.length, max: 1000 }),
      0.5,
    ];

    // Act
    const colors = outside.map(hatColorOf);

    // Assert
    colors.forEach((color) => expect(color).toBe(DEFAULT_HAT_COLOR));
  });

  it('holds distinct hex colours', () => {
    // Act
    const unique = new Set(HAT_COLORS);

    // Assert
    expect(unique.size).toBe(HAT_COLORS.length);
    HAT_COLORS.forEach((color) => expect(color).toMatch(/^#[0-9a-f]{6}$/));
  });
});
