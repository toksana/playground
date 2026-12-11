import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import {
  addImpulse,
  decayEnergy,
  ENERGY_HALF_LIFE_SECONDS,
  MAX_ENERGY,
} from './shakeImpulse';

const randomEnergy = (): number =>
  faker.number.float({ min: 0, max: MAX_ENERGY });

describe('addImpulse', () => {
  it('keeps energy within [0, MAX_ENERGY] for any impulse', () => {
    const pairs = Array.from({ length: 200 }, () => ({
      energy: randomEnergy(),
      impulse: faker.number.float({ min: -5, max: 5 }),
    }));

    const results = pairs.map(({ energy, impulse }) =>
      addImpulse(energy, impulse),
    );

    expect(results.filter((e) => e < 0 || e > MAX_ENERGY)).toEqual([]);
  });

  it('adds a small impulse as is', () => {
    const energy = faker.number.float({ min: 0, max: 0.4 });
    const impulse = faker.number.float({ min: 0, max: 0.4 });

    const result = addImpulse(energy, impulse);

    expect(result).toBeCloseTo(energy + impulse);
  });
});

describe('decayEnergy', () => {
  it('decays monotonically to exactly 0 at any frame rate', () => {
    const fps = faker.number.int({ min: 20, max: 144 });
    const frames = fps * 20 * ENERGY_HALF_LIFE_SECONDS;

    const trace = Array.from({ length: frames }).reduce<number[]>(
      (acc) => [...acc, decayEnergy(acc.at(-1) ?? MAX_ENERGY, 1 / fps)],
      [],
    );

    const rises = trace.filter((e, i) => i > 0 && e > trace[i - 1]);
    expect(rises).toEqual([]);
    expect(trace.at(-1)).toBe(0);
  });

  it('halves energy after one half-life', () => {
    const energy = faker.number.float({ min: 0.1, max: MAX_ENERGY });

    const result = decayEnergy(energy, ENERGY_HALF_LIFE_SECONDS);

    expect(result).toBeCloseTo(energy / 2);
  });

  it('does not depend on how the time is split into frames', () => {
    // Stays well above the snap-to-zero threshold.
    const energy = faker.number.float({ min: 0.5, max: MAX_ENERGY });
    const seconds = faker.number.float({ min: 0.01, max: 0.5 });
    const steps = faker.number.int({ min: 2, max: 30 });

    const split = Array.from({ length: steps }).reduce<number>(
      (e) => decayEnergy(e, seconds / steps),
      energy,
    );
    const whole = decayEnergy(energy, seconds);

    expect(split).toBeCloseTo(whole);
  });

  it('leaves energy unchanged for a zero or negative delta', () => {
    const energy = faker.number.float({ min: 0.1, max: MAX_ENERGY });

    const results = [0, -faker.number.float({ min: 0.01, max: 1 })].map((dt) =>
      decayEnergy(energy, dt),
    );

    expect(results).toEqual([energy, energy]);
  });
});
