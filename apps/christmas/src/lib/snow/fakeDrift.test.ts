import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { stepFakeDrift } from './fakeDrift';
import type { FakeDriftRates } from './fakeDrift';

const SAMPLES = 200;

const makeRates = (): FakeDriftRates => ({
  fillSeconds: faker.number.float({ min: 1, max: 30 }),
  dropPerSecond: faker.number.float({ min: 0.5, max: 5 }),
});

const runFrames = (
  frames: number,
  fps: number,
  energy: number,
  start: number,
  rates: FakeDriftRates,
): number[] =>
  Array.from({ length: frames }).reduce<number[]>(
    (levels) => [
      ...levels,
      stepFakeDrift(levels[levels.length - 1] ?? start, energy, 1 / fps, rates),
    ],
    [],
  );

describe('stepFakeDrift', () => {
  it('stays within [0, 1] for any level, energy and step', () => {
    const rates = makeRates();
    const inputs = Array.from({ length: SAMPLES }, () => ({
      level: faker.number.float({ min: -1, max: 2 }),
      energy: faker.number.float({ min: -1, max: 2 }),
      dt: faker.number.float({ min: 0, max: 10 }),
    }));

    const levels = inputs.map(({ level, energy, dt }) =>
      stepFakeDrift(level, energy, dt, rates),
    );

    expect(levels.filter((l) => l < 0 || l > 1)).toEqual([]);
  });

  it('keeps the level when no time passes', () => {
    const rates = makeRates();
    const level = faker.number.float({ min: 0, max: 1 });
    const energy = faker.number.float({ min: 0, max: 1 });

    const next = stepFakeDrift(level, energy, 0, rates);

    expect(next).toBe(level);
  });

  it('fills from 0 to exactly 1 in fillSeconds of calm at any frame rate', () => {
    const rates = makeRates();
    const fps = faker.number.int({ min: 20, max: 144 });
    const frames = Math.ceil(rates.fillSeconds * fps);

    const levels = runFrames(frames, fps, 0, 0, rates);
    const halfway = levels[Math.floor(frames / 2) - 1] ?? 0;

    expect(halfway).toBeGreaterThan(0.4);
    expect(halfway).toBeLessThan(0.6);
    expect(levels[levels.length - 1]).toBe(1);
  });

  it('under a shake, drops to exactly 1 - energy and never rises', () => {
    const rates = makeRates();
    const fps = faker.number.int({ min: 20, max: 144 });
    const energy = faker.number.float({ min: 0.1, max: 1 });
    const frames = fps * 5;

    const levels = runFrames(frames, fps, energy, 1, rates);

    const rises = levels.filter((l, i) => i > 0 && l > (levels[i - 1] ?? 1));
    expect(rises).toEqual([]);
    expect(Math.min(...levels)).toBeCloseTo(1 - energy, 10);
  });

  it('drains a full drift to 0 under the strongest shake', () => {
    const rates = makeRates();
    const seconds = 1 / rates.dropPerSecond;
    const steps = faker.number.int({ min: 1, max: 60 });

    const levels = runFrames(steps, steps / seconds, 1, 1, rates);

    expect(levels[levels.length - 1]).toBeCloseTo(0, 10);
  });
});
