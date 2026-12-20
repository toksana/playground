import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import type { Vec2 } from '@/lib/santa/spring';
import {
  ENERGY_HALF_LIFE_SECONDS,
  MAX_WIND,
  WIND_HALF_LIFE_SECONDS,
} from './config';
import {
  addImpulse,
  applyImpulse,
  decayEnergy,
  decayShake,
  MAX_ENERGY,
  SHAKE_AT_REST,
} from './shakeImpulse';
import type { ShakeState } from './shakeImpulse';

const SAMPLES = 200;

const randomEnergy = (): number =>
  faker.number.float({ min: 0, max: MAX_ENERGY });

const randomVec = (max: number): Vec2 => ({
  x: faker.number.float({ min: -max, max }),
  z: faker.number.float({ min: -max, max }),
});

const randomDirection = (): Vec2 => {
  const angle = faker.number.float({ min: 0, max: 2 * Math.PI });
  return { x: Math.cos(angle), z: Math.sin(angle) };
};

const randomShake = (): ShakeState => ({
  energy: faker.number.float({ min: 0.1, max: MAX_ENERGY }),
  direction: randomDirection(),
  wind: randomVec(MAX_WIND / 2),
});

const length = ({ x, z }: Vec2): number => Math.hypot(x, z);

// Decays `start` frame by frame at `fps` for `seconds`; keeps every frame.
const decayTrace = (
  start: ShakeState,
  fps: number,
  seconds: number,
): ShakeState[] =>
  Array.from({ length: Math.round(fps * seconds) }).reduce<ShakeState[]>(
    (trace) => [...trace, decayShake(trace.at(-1) ?? start, 1 / fps)],
    [],
  );

describe('addImpulse', () => {
  it('keeps energy within [0, MAX_ENERGY] for any impulse', () => {
    const pairs = Array.from({ length: SAMPLES }, () => ({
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

describe('applyImpulse', () => {
  it('keeps the wind within MAX_WIND for any run of impulses', () => {
    // Arrange
    const impulses = Array.from({ length: SAMPLES }, () => ({
      strength: faker.number.float({ min: 0, max: 5 }),
      direction: randomVec(10),
    }));

    // Act
    const trace = impulses.reduce<ShakeState[]>(
      (acc, impulse) => [
        ...acc,
        applyImpulse(acc.at(-1) ?? SHAKE_AT_REST, impulse),
      ],
      [],
    );

    // Assert
    const tooStrong = trace.filter((s) => length(s.wind) > MAX_WIND + 1e-9);
    expect(tooStrong).toEqual([]);
  });

  it('turns the wind towards the impulse and remembers its unit direction', () => {
    // Arrange
    const strength = faker.number.float({ min: 0.05, max: 0.5 });
    const direction = randomVec(10);

    // Act
    const next = applyImpulse(SHAKE_AT_REST, { strength, direction });

    // Assert
    const along = next.wind.x * direction.x + next.wind.z * direction.z;
    expect(along).toBeGreaterThan(0);
    expect(length(next.direction ?? { x: 0, z: 0 })).toBeCloseTo(1);
  });

  it('adds energy but leaves wind and direction alone without a direction', () => {
    // Arrange
    const state = randomShake();
    const strength = faker.number.float({ min: 0.05, max: 0.5 });

    // Act
    const next = applyImpulse(state, { strength, direction: null });

    // Assert
    expect(next.wind).toEqual(state.wind);
    expect(next.direction).toEqual(state.direction);
    expect(next.energy).toBeCloseTo(addImpulse(state.energy, strength));
  });

  it('treats a zero direction like no direction', () => {
    // Arrange
    const state = randomShake();

    // Act
    const next = applyImpulse(state, {
      strength: faker.number.float({ min: 0.05, max: 0.5 }),
      direction: { x: 0, z: 0 },
    });

    // Assert
    expect(next.wind).toEqual(state.wind);
    expect(next.direction).toEqual(state.direction);
  });
});

describe('decayShake', () => {
  it('drains energy and wind monotonically to exactly 0 at any frame rate', () => {
    // Arrange
    const fps = faker.number.int({ min: 20, max: 144 });
    const seconds =
      20 * Math.max(ENERGY_HALF_LIFE_SECONDS, WIND_HALF_LIFE_SECONDS);

    // Act
    const trace = decayTrace(randomShake(), fps, seconds);

    // Assert
    const rises = trace.filter(
      (s, i) =>
        i > 0 &&
        (s.energy > trace[i - 1].energy ||
          length(s.wind) > length(trace[i - 1].wind)),
    );
    expect(rises).toEqual([]);
    expect(trace.at(-1)).toEqual(SHAKE_AT_REST);
  });

  it('keeps the direction while energy is left and forgets it once calm', () => {
    // Arrange
    const state = randomShake();
    const fps = faker.number.int({ min: 20, max: 144 });

    // Act
    const trace = decayTrace(state, fps, 20 * ENERGY_HALF_LIFE_SECONDS);

    // Assert
    const lost = trace.filter((s) => s.energy > 0 && s.direction === null);
    const kept = trace.filter((s) => s.energy === 0 && s.direction !== null);
    expect(lost).toEqual([]);
    expect(kept).toEqual([]);
  });

  it('fades the wind faster than the energy', () => {
    // Arrange
    const state = { ...randomShake(), energy: 1, wind: { x: MAX_WIND, z: 0 } };

    // Act
    const next = decayShake(state, ENERGY_HALF_LIFE_SECONDS);

    // Assert
    expect(length(next.wind) / MAX_WIND).toBeLessThan(next.energy);
  });
});
