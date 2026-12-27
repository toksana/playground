import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { DRIFT_X, DRIFT_Y, driftAt } from './cameraDrift';

const FRAME = 1 / 60;

describe('driftAt', () => {
  it('starts on the axis, so the first frame does not jump', () => {
    expect(driftAt(0)).toEqual({ x: 0, y: 0 });
  });

  it('stays within its limits and moves slowly at any time', () => {
    Array.from({ length: 200 }).forEach(() => {
      const t = faker.number.float({ min: 0, max: 3600 });

      const now = driftAt(t);
      const next = driftAt(t + FRAME);

      expect(Math.abs(now.x)).toBeLessThanOrEqual(DRIFT_X);
      expect(Math.abs(now.y)).toBeLessThanOrEqual(DRIFT_Y);
      expect(Math.hypot(next.x - now.x, next.y - now.y)).toBeLessThan(0.005);
    });
  });

  it('reaches both sides', () => {
    const xs = Array.from({ length: 600 }, (_, i) => driftAt(i / 10).x);

    expect(Math.max(...xs)).toBeGreaterThan(DRIFT_X * 0.99);
    expect(Math.min(...xs)).toBeLessThan(-DRIFT_X * 0.99);
  });
});
