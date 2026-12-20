import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import {
  kickSpring,
  SPRING_AT_REST,
  springAngle,
  springParams,
  stepSpring,
} from './spring';
import type { Spring2, SpringParams, Vec2 } from './spring';

const SAMPLES = 50;

const randomAngle = () => faker.number.float({ min: -1.5, max: 1.5 });
const randomTarget = (): Vec2 => ({ x: randomAngle(), z: randomAngle() });
const randomSpring = (): Spring2 => ({
  x: randomAngle(),
  z: randomAngle(),
  vx: faker.number.float({ min: -5, max: 5 }),
  vz: faker.number.float({ min: -5, max: 5 }),
});
const randomParams = (): SpringParams =>
  springParams(
    faker.number.float({ min: 0.5, max: 4 }),
    faker.number.float({ min: 0.1, max: 2 }),
  );

// Steps the spring for `seconds` at `fps`, keeping every frame.
const simulate = (
  spring: Spring2,
  target: Vec2,
  params: SpringParams,
  seconds: number,
  fps: number,
): Spring2[] =>
  Array.from({ length: Math.round(seconds * fps) }).reduce<Spring2[]>(
    (trace) => [
      ...trace,
      stepSpring(trace.at(-1) ?? spring, target, params, 1 / fps),
    ],
    [],
  );

describe('stepSpring', () => {
  it('converges to any target for random params and frame rates', () => {
    // Arrange
    const cases = Array.from({ length: SAMPLES }, () => ({
      spring: randomSpring(),
      target: randomTarget(),
      params: randomParams(),
      fps: faker.number.int({ min: 20, max: 144 }),
    }));

    // Act
    const misses = cases
      .map(({ spring, target, params, fps }) => {
        const end = simulate(spring, target, params, 30, fps).at(-1);
        return end
          ? springAngle({ x: end.x - target.x, z: end.z - target.z })
          : Infinity;
      })
      .filter((miss) => miss > 1e-3);

    // Assert
    expect(misses).toEqual([]);
  });

  it('ends in the same state at 30 and 144 fps', () => {
    // Arrange
    const spring = randomSpring();
    const target = randomTarget();
    const params = randomParams();

    // Act
    const slow = simulate(spring, target, params, 1, 30).at(-1);
    const fast = simulate(spring, target, params, 1, 144).at(-1);

    // Assert
    expect(slow?.x).toBeCloseTo(fast?.x ?? NaN, 2);
    expect(slow?.z).toBeCloseTo(fast?.z ?? NaN, 2);
  });

  it('never overshoots when critically damped', () => {
    // Arrange
    const params = springParams(faker.number.float({ min: 0.5, max: 4 }), 1);
    const start: Spring2 = {
      ...SPRING_AT_REST,
      x: faker.number.float({ min: 0.1, max: 1.5 }),
    };

    // Act
    const trace = simulate(start, { x: 0, z: 0 }, params, 5, 60);

    // Assert
    const crossed = trace.filter((s) => s.x < 0);
    expect(crossed).toEqual([]);
  });

  it('overshoots when underdamped', () => {
    // Arrange
    const params = springParams(2, faker.number.float({ min: 0.1, max: 0.4 }));
    const start: Spring2 = { ...SPRING_AT_REST, x: 1 };

    // Act
    const trace = simulate(start, { x: 0, z: 0 }, params, 2, 60);

    // Assert
    expect(Math.min(...trace.map((s) => s.x))).toBeLessThan(0);
  });

  it('stays finite after a one-second frame', () => {
    // Arrange
    const spring = randomSpring();

    // Act
    const next = stepSpring(spring, randomTarget(), springParams(4, 0.1), 1);

    // Assert
    expect(Object.values(next).filter((v) => !Number.isFinite(v))).toEqual([]);
    expect(springAngle(next)).toBeLessThan(10);
  });

  it('returns the spring unchanged for a zero or negative step', () => {
    // Arrange
    const spring = randomSpring();
    const dt = faker.number.float({ min: -1, max: 0 });

    // Act
    const next = stepSpring(spring, randomTarget(), randomParams(), dt);

    // Assert
    expect(next).toEqual(spring);
  });
});

describe('kickSpring', () => {
  it('adds the impulse to the rates and leaves the angles alone', () => {
    // Arrange
    const spring = randomSpring();
    const impulse = randomTarget();

    // Act
    const next = kickSpring(spring, impulse);

    // Assert
    expect(next).toEqual({
      x: spring.x,
      z: spring.z,
      vx: spring.vx + impulse.x,
      vz: spring.vz + impulse.z,
    });
  });
});
