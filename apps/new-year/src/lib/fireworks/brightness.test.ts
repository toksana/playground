import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { brightnessFor, REFERENCE_COUNT } from './brightness';

describe('brightnessFor', () => {
  it('keeps the total light the same for any spark count', () => {
    const base = faker.number.float({ min: 0.1, max: 2 });
    const counts = Array.from({ length: 20 }, () =>
      faker.number.int({ min: 1, max: 500_000 }),
    );

    const totals = counts.map((count) => count * brightnessFor(count, base));

    totals.forEach((total) =>
      expect(total / (base * REFERENCE_COUNT)).toBeCloseTo(1),
    );
  });

  it('is the tuned value at the reference count', () => {
    const base = faker.number.float({ min: 0.1, max: 2 });

    const brightness = brightnessFor(REFERENCE_COUNT, base);

    expect(brightness).toBeCloseTo(base);
  });

  it('is dark without sparks', () => {
    expect(brightnessFor(0, 1)).toBe(0);
  });
});
