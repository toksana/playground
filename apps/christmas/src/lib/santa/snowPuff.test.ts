import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { PUFF_LIFE_MAX } from './config';
import { createPuff, isPuffing, stepPuff } from './snowPuff';
import type { PuffOrigin, PuffPiece } from './snowPuff';

const DT = 1 / 60;

const randomOrigin = (): PuffOrigin => ({
  y: faker.number.float({ min: 0.05, max: 0.5 }),
  radius: faker.number.float({ min: 0, max: 0.2 }),
});
const randomCount = () => faker.number.int({ min: 1, max: 80 });
const random = () => faker.number.float({ min: 0, max: 0.999999 });

// Steps a puff for `seconds`; keeps every frame.
const run = (pieces: PuffPiece[], seconds: number, dt = DT): PuffPiece[][] =>
  Array.from({ length: Math.ceil(seconds / dt) }).reduce<PuffPiece[][]>(
    (trace) => [...trace, stepPuff(trace.at(-1) ?? pieces, dt)],
    [pieces],
  );

describe('createPuff', () => {
  it('throws every lump up and out from the shoulder ring', () => {
    // Arrange
    const origin = randomOrigin();
    const count = randomCount();

    // Act
    const pieces = createPuff(count, origin, random);

    // Assert
    expect(pieces).toHaveLength(count);
    const wrong = pieces.filter(({ position: p, velocity: v, alive }) => {
      const out = p.x * v.x + p.z * v.z;
      return (
        !alive ||
        v.y <= 0 ||
        p.y !== origin.y ||
        Math.abs(Math.hypot(p.x, p.z) - origin.radius) > 1e-9 ||
        out < -1e-12
      );
    });
    expect(wrong).toEqual([]);
  });
});

describe('stepPuff', () => {
  it('keeps the count and never shows a lump under the floor', () => {
    // Arrange
    const pieces = createPuff(randomCount(), randomOrigin(), random);
    const dt = faker.number.float({ min: 1 / 144, max: 1 / 20 });

    // Act
    const trace = run(pieces, PUFF_LIFE_MAX, dt);

    // Assert
    expect(trace.every((frame) => frame.length === pieces.length)).toBe(true);
    const under = trace.flat().filter((p) => p.alive && p.position.y <= 0);
    expect(under).toEqual([]);
  });

  it('never brings a dead lump back', () => {
    // Arrange
    const pieces = createPuff(randomCount(), randomOrigin(), random);

    // Act
    const trace = run(pieces, PUFF_LIFE_MAX);

    // Assert
    const revived = trace
      .slice(1)
      .flatMap((frame, f) =>
        frame.filter((p, i) => p.alive && !trace[f][i].alive),
      );
    expect(revived).toEqual([]);
  });

  it('is over once the longest life has passed', () => {
    // Arrange
    const pieces = createPuff(randomCount(), randomOrigin(), random);

    // Act
    const trace = run(pieces, PUFF_LIFE_MAX + DT);

    // Assert
    expect(isPuffing(trace[0])).toBe(true);
    expect(isPuffing(trace.at(-1) ?? pieces)).toBe(false);
  });

  it('kills a lump that reaches the floor, however long it could live', () => {
    // Arrange
    const falling: PuffPiece = {
      position: {
        x: 0,
        y: faker.number.float({ min: 0.0001, max: 0.001 }),
        z: 0,
      },
      velocity: { x: 0, y: faker.number.float({ min: -2, max: -1 }), z: 0 },
      age: 0,
      life: faker.number.float({ min: 10, max: 100 }),
      alive: true,
    };

    // Act
    const [next] = stepPuff([falling], DT);

    // Assert
    expect(next?.alive).toBe(false);
  });

  it('kills a lump high in the air once it outlives its life', () => {
    // Arrange
    const life = faker.number.float({ min: 0.1, max: 1 });
    const floating: PuffPiece = {
      position: { x: 0, y: 100, z: 0 },
      velocity: { x: 0, y: 0, z: 0 },
      age: 0,
      life,
      alive: true,
    };

    // Act
    const trace = run([floating], life + DT);

    // Assert
    expect(trace[1]?.[0]?.alive).toBe(true);
    expect(trace.at(-1)?.[0]?.alive).toBe(false);
  });

  it('leaves a dead lump where it is', () => {
    // Arrange
    const [piece] = createPuff(1, randomOrigin(), random);
    const dead = { ...piece, alive: false };

    // Act
    const [next] = stepPuff([dead], DT);

    // Assert
    expect(next).toEqual(dead);
  });

  it('a zero step changes nothing', () => {
    // Arrange
    const pieces = createPuff(randomCount(), randomOrigin(), random);

    // Act
    const next = stepPuff(pieces, 0);

    // Assert
    expect(next).toEqual(pieces);
  });
});
