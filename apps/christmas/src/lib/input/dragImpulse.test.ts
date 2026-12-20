import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { DRAG_CALM_SPEED, DRAG_MAX_IMPULSE, MAX_DRAG_TILT } from './config';
import { dragImpulse, dragTiltTarget, screenToWorld } from './dragImpulse';
import type { PixelDelta } from './dragImpulse';

const SAMPLES = 200;

const randomViewport = (): number => faker.number.int({ min: 200, max: 3000 });
const randomDelta = (max: number): PixelDelta => ({
  dx: faker.number.float({ min: -max, max }),
  dy: faker.number.float({ min: -max, max }),
});
const randomSeconds = (): number =>
  faker.number.float({ min: 0.001, max: 0.1 });

describe('screenToWorld', () => {
  it('maps right to +x and up to -z', () => {
    // Arrange
    const px = faker.number.float({ min: 1, max: 100 });

    // Act
    const right = screenToWorld({ dx: px, dy: 0 });
    const up = screenToWorld({ dx: 0, dy: -px });

    // Assert
    expect(right).toEqual({ x: px, z: 0 });
    expect(up).toEqual({ x: 0, z: -px });
  });
});

describe('dragImpulse', () => {
  it('stays within [0, DRAG_MAX_IMPULSE] for any drag', () => {
    // Arrange
    const cases = Array.from({ length: SAMPLES }, () => ({
      delta: randomDelta(5000),
      seconds: faker.number.float({ min: -1, max: 1 }),
      viewport: faker.number.int({ min: 0, max: 3000 }),
    }));

    // Act
    const strengths = cases.map(
      ({ delta, seconds, viewport }) =>
        dragImpulse(delta, seconds, viewport).strength,
    );

    // Assert
    const outside = strengths.filter((s) => s < 0 || s > DRAG_MAX_IMPULSE);
    expect(outside).toEqual([]);
  });

  it('gives nothing for no movement or a slow drag', () => {
    // Arrange
    const viewport = randomViewport();
    const seconds = randomSeconds();
    const slowPx = DRAG_CALM_SPEED * seconds * viewport * 0.9;
    const angle = faker.number.float({ min: 0, max: 2 * Math.PI });
    const slow = { dx: Math.cos(angle) * slowPx, dy: Math.sin(angle) * slowPx };

    // Act
    const still = dragImpulse({ dx: 0, dy: 0 }, seconds, viewport);
    const crawl = dragImpulse(slow, seconds, viewport);

    // Assert
    expect(still.strength).toBe(0);
    expect(crawl.strength).toBe(0);
  });

  it('throws the contents opposite to a fast drag', () => {
    // Arrange
    const viewport = randomViewport();
    const angle = faker.number.float({ min: 0, max: 2 * Math.PI });
    const px = viewport * faker.number.float({ min: 0.05, max: 0.5 });
    const delta = { dx: Math.cos(angle) * px, dy: Math.sin(angle) * px };
    const seconds = 0.016;

    // Act
    const { strength, direction } = dragImpulse(delta, seconds, viewport);

    // Assert
    const moved = screenToWorld(delta);
    const along = (direction?.x ?? 0) * moved.x + (direction?.z ?? 0) * moved.z;
    expect(strength).toBeGreaterThan(0);
    expect(along).toBeLessThan(0);
  });

  it('feels the same at any screen size', () => {
    // Arrange
    const small = randomViewport();
    const factor = faker.number.float({ min: 1.5, max: 4 });
    const delta = randomDelta(small / 10);
    const seconds = randomSeconds();

    // Act
    const onSmall = dragImpulse(delta, seconds, small);
    const onLarge = dragImpulse(
      { dx: delta.dx * factor, dy: delta.dy * factor },
      seconds,
      small * factor,
    );

    // Assert
    expect(onLarge.strength).toBeCloseTo(onSmall.strength, 9);
  });
});

describe('dragTiltTarget', () => {
  it('never tilts past MAX_DRAG_TILT for any offset', () => {
    // Arrange
    const cases = Array.from({ length: SAMPLES }, () => ({
      offset: randomDelta(10000),
      viewport: faker.number.int({ min: 0, max: 3000 }),
    }));

    // Act
    const tilts = cases.map(({ offset, viewport }) =>
      dragTiltTarget(offset, viewport),
    );

    // Assert
    const tooFar = tilts.filter(
      (t) => Math.hypot(t.x, t.z) > MAX_DRAG_TILT + 1e-12,
    );
    expect(tooFar).toEqual([]);
  });

  it('leans the globe towards the finger', () => {
    // Arrange
    const viewport = randomViewport();
    const offset = randomDelta(viewport);

    // Act
    const tilt = dragTiltTarget(offset, viewport);

    // Assert
    const world = screenToWorld(offset);
    expect(tilt.x * world.x + tilt.z * world.z).toBeGreaterThan(0);
  });

  it('stands upright with no offset', () => {
    // Act
    const tilt = dragTiltTarget({ dx: 0, dy: 0 }, randomViewport());

    // Assert
    expect(tilt).toEqual({ x: 0, z: 0 });
  });
});
