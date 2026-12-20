import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { MOUND_COLLAPSE_SECONDS, MOUND_RISE_SECONDS } from './config';
import { stepMound } from './mound';
import type { SantaState } from './santaMachine';

const SAMPLES = 200;
const DT = 1 / 60;
const STATES: readonly SantaState[] = [
  'idle',
  'wobble',
  'fallen',
  'rising',
  'buried',
  'shakeOff',
];
const NOT_BURIED = STATES.filter((s) => s !== 'buried');

// Steps the mound in one state for `seconds`; keeps every value.
const trace = (start: number, state: SantaState, seconds: number): number[] =>
  Array.from({ length: Math.ceil(seconds / DT) }).reduce<number[]>(
    (values) => [...values, stepMound(values.at(-1) ?? start, state, DT)],
    [start],
  );

describe('stepMound', () => {
  it('stays in [0, 1] for random inputs', () => {
    // Arrange
    const cases = Array.from({ length: SAMPLES }, () => ({
      mound: faker.number.float({ min: -1, max: 2 }),
      state: faker.helpers.arrayElement(STATES),
      dt: faker.number.float({ min: -1, max: 10 }),
    }));

    // Act
    const mounds = cases.map(({ mound, state, dt }) =>
      stepMound(mound, state, dt),
    );

    // Assert
    expect(mounds.filter((m) => m < 0 || m > 1)).toEqual([]);
  });

  it('grows steadily while buried and is full after MOUND_RISE_SECONDS', () => {
    // Arrange
    const seconds = MOUND_RISE_SECONDS + DT;

    // Act
    const values = trace(0, 'buried', seconds);

    // Assert
    const drops = values.filter((m, i) => i > 0 && m < (values[i - 1] ?? 0));
    expect(drops).toEqual([]);
    expect(values.at(-1)).toBe(1);
  });

  it('is not full before MOUND_RISE_SECONDS', () => {
    // Arrange
    const seconds = MOUND_RISE_SECONDS - 2 * DT;

    // Act
    const values = trace(0, 'buried', seconds);

    // Assert
    expect(values.at(-1)).toBeLessThan(1);
  });

  it('collapses from any height within MOUND_COLLAPSE_SECONDS otherwise', () => {
    // Arrange
    const cases = Array.from({ length: SAMPLES }, () => ({
      mound: faker.number.float({ min: 0, max: 1 }),
      state: faker.helpers.arrayElement(NOT_BURIED),
    }));

    // Act
    const ends = cases.map(
      ({ mound, state }) =>
        trace(mound, state, MOUND_COLLAPSE_SECONDS + DT).at(-1) ?? NaN,
    );

    // Assert
    expect(ends.filter((m) => m !== 0)).toEqual([]);
  });

  it('a zero or negative step changes nothing', () => {
    // Arrange
    const mound = faker.number.float({ min: 0, max: 1 });
    const state = faker.helpers.arrayElement(STATES);
    const dt = faker.number.float({ min: -1, max: 0 });

    // Act
    const next = stepMound(mound, state, dt);

    // Assert
    expect(next).toBe(mound);
  });
});
