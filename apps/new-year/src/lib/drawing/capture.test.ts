import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { appendPoint, MIN_POINT_DISTANCE, toPadPoint } from './capture';
import { makePoint, makeStroke } from './testFactories';

const makeBox = () => ({
  left: faker.number.float({ min: 0, max: 500 }),
  top: faker.number.float({ min: 0, max: 500 }),
  width: faker.number.float({ min: 50, max: 800 }),
  height: faker.number.float({ min: 50, max: 800 }),
});

describe('toPadPoint', () => {
  it('maps the box corners to 0 and 1', () => {
    const box = makeBox();

    const topLeft = toPadPoint(box.left, box.top, box);
    const bottomRight = toPadPoint(
      box.left + box.width,
      box.top + box.height,
      box,
    );

    expect(topLeft).toEqual({ x: 0, y: 0 });
    expect(bottomRight.x).toBeCloseTo(1);
    expect(bottomRight.y).toBeCloseTo(1);
  });

  it('pins a pointer outside the box to its edge', () => {
    const box = makeBox();

    const point = toPadPoint(box.left - 10, box.top + box.height + 10, box);

    expect(point).toEqual({ x: 0, y: 1 });
  });

  it('never returns NaN for an empty box', () => {
    const box = { left: 0, top: 0, width: 0, height: 0 };

    const point = toPadPoint(faker.number.float(), faker.number.float(), box);

    expect(point).toEqual({ x: 0, y: 0 });
  });
});

describe('appendPoint', () => {
  it('starts a stroke with the first point', () => {
    const point = makePoint();

    const stroke = appendPoint([], point);

    expect(stroke).toEqual([point]);
  });

  it('skips a point closer than the minimum distance', () => {
    const stroke = makeStroke();
    const last = stroke[stroke.length - 1];
    const near = { x: last.x + MIN_POINT_DISTANCE / 2, y: last.y };

    const result = appendPoint(stroke, near);

    expect(result).toBe(stroke);
  });

  it('adds a point exactly at the minimum distance', () => {
    const origin = { x: 0, y: 0 };
    const atLimit = { x: MIN_POINT_DISTANCE, y: 0 };

    const result = appendPoint([origin], atLimit);

    expect(result).toEqual([origin, atLimit]);
  });

  it('adds a far point without mutating the stroke', () => {
    const stroke = makeStroke();
    const before = [...stroke];
    const last = stroke[stroke.length - 1];
    const far = { x: last.x + 2 * MIN_POINT_DISTANCE, y: last.y };

    const result = appendPoint(stroke, far);

    expect(result).toEqual([...before, far]);
    expect(stroke).toEqual(before);
  });
});
