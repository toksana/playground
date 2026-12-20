import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { SHAKE_OFF_SECONDS, SHIVER_ANGLE } from './config';
import { HOP_AT_REST, shiverAngle, startHop, stepHop } from './hop';
import type { Hop } from './hop';

const SAMPLES = 200;
const DT = 1 / 60;

// Steps a hop from its start for `seconds` at a fixed frame time.
const flight = (seconds: number, dt = DT): Hop[] =>
  Array.from({ length: Math.ceil(seconds / dt) }).reduce<Hop[]>(
    (trace) => [...trace, stepHop(trace.at(-1) ?? startHop(), dt)],
    [startHop()],
  );

describe('stepHop', () => {
  it('never goes below the floor for random states and frame times', () => {
    // Arrange
    const cases = Array.from({ length: SAMPLES }, () => ({
      hop: {
        y: faker.number.float({ min: 0, max: 0.2 }),
        vy: faker.number.float({ min: -2, max: 2 }),
      },
      dt: faker.number.float({ min: -0.1, max: 1 }),
    }));

    // Act
    const next = cases.map(({ hop, dt }) => stepHop(hop, dt));

    // Assert
    expect(next.filter((h) => h.y < 0)).toEqual([]);
  });

  it('goes up, then lands at rest before SHAKE_OFF_SECONDS', () => {
    // Arrange
    const dt = faker.number.float({ min: 1 / 144, max: 1 / 30 });

    // Act
    const trace = flight(SHAKE_OFF_SECONDS, dt);

    // Assert
    expect(trace[1]?.y).toBeGreaterThan(0);
    expect(trace.at(-1)).toEqual(HOP_AT_REST);
  });

  it('stays at rest once landed', () => {
    // Arrange
    const dt = faker.number.float({ min: 0, max: 1 });

    // Act
    const next = stepHop(HOP_AT_REST, dt);

    // Assert
    expect(next).toEqual(HOP_AT_REST);
  });
});

describe('shiverAngle', () => {
  it('stays inside an amplitude that only shrinks with time', () => {
    // Arrange
    const times = Array.from({ length: SAMPLES }, () =>
      faker.number.float({ min: -1, max: SHAKE_OFF_SECONDS * 2 }),
    );

    // Act
    const outside = times.filter((t) => {
      const fade = Math.max(0, 1 - Math.max(0, t) / SHAKE_OFF_SECONDS);
      return Math.abs(shiverAngle(t)) > SHIVER_ANGLE * fade + 1e-12;
    });

    // Assert
    expect(outside).toEqual([]);
  });

  it('is 0 at the start and from SHAKE_OFF_SECONDS on', () => {
    // Arrange
    const after = faker.number.float({
      min: SHAKE_OFF_SECONDS,
      max: SHAKE_OFF_SECONDS * 3,
    });

    // Act
    const angles = [0, SHAKE_OFF_SECONDS, after].map(shiverAngle);

    // Assert
    expect(angles).toEqual([0, 0, 0]);
  });

  it('actually wiggles both ways while shaking off', () => {
    // Arrange
    const times = Array.from(
      { length: 60 },
      (_, i) => (i / 60) * SHAKE_OFF_SECONDS,
    );

    // Act
    const angles = times.map(shiverAngle);

    // Assert
    expect(Math.max(...angles)).toBeGreaterThan(0);
    expect(Math.min(...angles)).toBeLessThan(0);
  });
});
