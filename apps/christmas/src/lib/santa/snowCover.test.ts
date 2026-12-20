import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { SNOW_COVER_FILL_SECONDS } from './config';
import type { SantaState } from './santaMachine';
import { stepSnowCover } from './snowCover';

const SAMPLES = 200;
const DT = 1 / 60;
const UPRIGHT_STATES = ['idle', 'wobble', 'rising'] as const;

const randomCover = () => faker.number.float({ min: 0, max: 1 });
const randomEnergy = () => faker.number.float({ min: 0.001, max: 1 });
const randomDelta = () => faker.number.float({ min: 0, max: 1 });
const randomUpright = (): SantaState =>
  faker.helpers.arrayElement(UPRIGHT_STATES);

const samples = <T>(make: () => T): T[] =>
  Array.from({ length: SAMPLES }, make);

// Steps a calm, standing Santa for `frames` frames; keeps every value.
const calmTrace = (start: number, frames: number): number[] =>
  Array.from({ length: frames }).reduce<number[]>(
    (trace) => [...trace, stepSnowCover(trace.at(-1) ?? 0, 0, 'idle', DT)],
    [start],
  );

describe('stepSnowCover', () => {
  it('stays in [0, 1] for random inputs', () => {
    // Arrange
    const cases = samples(() => ({
      cover: faker.number.float({ min: -1, max: 2 }),
      energy: faker.number.float({ min: 0, max: 1 }),
      state: faker.helpers.arrayElement([
        ...UPRIGHT_STATES,
        'fallen',
        'buried',
        'shakeOff',
      ] as const),
      dt: faker.number.float({ min: -1, max: 5 }),
    }));

    // Act
    const covers = cases.map(({ cover, energy, state, dt }) =>
      stepSnowCover(cover, energy, state, dt),
    );

    // Assert
    expect(covers.filter((c) => c < 0 || c > 1)).toEqual([]);
  });

  it('grows monotonically while calm and is full after the fill time', () => {
    // Arrange
    const frames = Math.ceil(SNOW_COVER_FILL_SECONDS / DT) + 1;

    // Act
    const trace = calmTrace(0, frames);

    // Assert
    const drops = trace.filter((c, i) => i > 0 && c < (trace[i - 1] ?? 0));
    expect(drops).toEqual([]);
    expect(trace.at(-1)).toBe(1);
  });

  it('is not full before the fill time', () => {
    // Arrange
    const frames = Math.floor(SNOW_COVER_FILL_SECONDS / DT) - 1;

    // Act
    const trace = calmTrace(0, frames);

    // Assert
    expect(trace.at(-1)).toBeLessThan(1);
  });

  it('never grows while shaken', () => {
    // Arrange
    const cases = samples(() => ({
      cover: randomCover(),
      energy: randomEnergy(),
      state: randomUpright(),
      dt: randomDelta(),
    }));

    // Act
    const grown = cases.filter(
      ({ cover, energy, state, dt }) =>
        stepSnowCover(cover, energy, state, dt) > cover,
    );

    // Assert
    expect(grown).toEqual([]);
  });

  it('a harder shake knocks off more', () => {
    // Arrange
    const cover = faker.number.float({ min: 0.5, max: 1 });
    const weak = faker.number.float({ min: 0.01, max: 0.4 });
    const strong = faker.number.float({ min: 0.5, max: 1 });

    // Act
    const afterWeak = stepSnowCover(cover, weak, 'wobble', DT);
    const afterStrong = stepSnowCover(cover, strong, 'wobble', DT);

    // Assert
    expect(afterStrong).toBeLessThan(afterWeak);
  });

  it('is cleared when he has fallen or shakes himself off', () => {
    // Arrange
    const cases = samples(() => ({
      cover: randomCover(),
      energy: faker.number.float({ min: 0, max: 1 }),
      state: faker.helpers.arrayElement(['fallen', 'shakeOff'] as const),
      dt: randomDelta(),
    }));

    // Act
    const covers = cases.map(({ cover, energy, state, dt }) =>
      stepSnowCover(cover, energy, state, dt),
    );

    // Assert
    expect(covers.filter((c) => c !== 0)).toEqual([]);
  });

  it('a zero step changes nothing', () => {
    // Arrange
    const cases = samples(() => ({
      cover: randomCover(),
      energy: faker.number.float({ min: 0, max: 1 }),
      state: randomUpright(),
    }));

    // Act
    const changed = cases.filter(
      ({ cover, energy, state }) =>
        stepSnowCover(cover, energy, state, 0) !== cover,
    );

    // Assert
    expect(changed).toEqual([]);
  });
});
