import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { stepStateSeconds } from './stateTimer';

const SAMPLES = 200;

const randomSeconds = () => faker.number.float({ min: 0, max: 60 });

describe('stepStateSeconds', () => {
  it('resets to 0 on a state change, whatever the time', () => {
    // Arrange
    const cases = Array.from({ length: SAMPLES }, () => ({
      seconds: randomSeconds(),
      dt: faker.number.float({ min: -1, max: 1 }),
    }));

    // Act
    const results = cases.map(({ seconds, dt }) =>
      stepStateSeconds(seconds, true, dt),
    );

    // Assert
    expect(results.filter((r) => r !== 0)).toEqual([]);
  });

  it('adds the frame time while the state holds', () => {
    // Arrange
    const seconds = randomSeconds();
    const dt = faker.number.float({ min: 0, max: 0.1 });

    // Act
    const next = stepStateSeconds(seconds, false, dt);

    // Assert
    expect(next).toBeCloseTo(seconds + dt);
  });

  it('never goes back on a negative or zero frame', () => {
    // Arrange
    const seconds = randomSeconds();
    const dt = faker.number.float({ min: -1, max: 0 });

    // Act
    const next = stepStateSeconds(seconds, false, dt);

    // Assert
    expect(next).toBe(seconds);
  });
});
