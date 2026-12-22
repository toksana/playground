import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { skyFrameFor } from './skyFrame';

describe('skyFrameFor', () => {
  it('stays inside the visible sky for any screen shape', () => {
    Array.from({ length: 50 }).forEach(() => {
      const width = faker.number.float({ min: 1, max: 40 });
      const height = faker.number.float({ min: 1, max: 40 });

      const { center, halfWidth, halfHeight } = skyFrameFor(width, height);

      expect(Math.abs(center.x) + halfWidth).toBeLessThan(width / 2);
      expect(Math.abs(center.y) + halfHeight).toBeLessThan(height / 2);
      expect(halfWidth).toBeGreaterThan(0);
      expect(halfHeight).toBeGreaterThan(0);
    });
  });

  it('sits above the middle of the screen', () => {
    const { center } = skyFrameFor(10, 10);

    expect(center.y).toBeGreaterThan(0);
  });
});
