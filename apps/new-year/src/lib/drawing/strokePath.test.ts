import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { strokesToPath, strokesToViewBox } from './strokePath';
import { makeStroke, makeStrokes } from './testFactories';

const countOf = (path: string, command: string): number =>
  path.split(command).length - 1;

describe('strokesToPath', () => {
  it('starts every stroke with a move and draws lines to the rest', () => {
    const strokes = makeStrokes();

    const path = strokesToPath(strokes);

    expect(countOf(path, 'M')).toBe(strokes.length);
    expect(countOf(path, 'L')).toBe(strokes.flat().length - strokes.length);
  });

  it('moves to the first point of a stroke, not to a later one', () => {
    const stroke = makeStroke(faker.number.int({ min: 2, max: 40 }));

    const path = strokesToPath([stroke]);

    expect(path.at(0)).toBe('M');
    expect(path.lastIndexOf('M')).toBe(0);
  });

  it('keeps the points in order', () => {
    const strokes = makeStrokes();

    const numbers =
      strokesToPath(strokes)
        .match(/[\d.]+/g)
        ?.map(Number) ?? [];

    const expected = strokes.flat().flatMap((p) => [p.x, p.y]);
    expect(numbers).toHaveLength(expected.length);
    numbers.forEach((n, i) => expect(n).toBeCloseTo(expected[i], 2));
  });

  it('is empty for an empty drawing', () => {
    const path = strokesToPath([]);

    expect(path).toBe('');
  });
});

describe('strokesToViewBox', () => {
  it('leaves room around every point', () => {
    const strokes = [makeStroke(faker.number.int({ min: 2, max: 40 }))];

    const [x, y, width, height] = strokesToViewBox(strokes)
      .split(' ')
      .map(Number);

    strokes.flat().forEach((p) => {
      expect(p.x).toBeGreaterThan(x);
      expect(p.x).toBeLessThan(x + width);
      expect(p.y).toBeGreaterThan(y);
      expect(p.y).toBeLessThan(y + height);
    });
  });

  it('falls back to the whole pad for an empty drawing', () => {
    const viewBox = strokesToViewBox([]);

    expect(viewBox).toBe('0 0 1 1');
  });
});
