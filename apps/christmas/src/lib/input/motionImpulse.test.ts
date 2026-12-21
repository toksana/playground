import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import type { Vec3 } from '@/lib/santa/proxySpheres';
import { MOTION_MAX_IMPULSE, MOTION_THRESHOLD } from './config';
import { STRONG_SHAKE_ENERGY } from '@/lib/snow/config';
import { highPassGravity, motionImpulse, toScreenAxes } from './motionImpulse';
import { applyImpulse, decayShake, SHAKE_AT_REST } from './shakeImpulse';

const SAMPLES = 200;
const EVENT_SECONDS = 1 / 60;

const randomAccel = (max: number): Vec3 => ({
  x: faker.number.float({ min: -max, max }),
  y: faker.number.float({ min: -max, max }),
  z: faker.number.float({ min: -max, max }),
});

const length = ({ x, y, z }: Vec3): number => Math.hypot(x, y, z);

// A vector of exactly `magnitude` along a random direction.
const accelOfLength = (magnitude: number): Vec3 => {
  const a = randomAccel(1);
  const scale = magnitude / (length(a) || 1);
  return { x: a.x * scale, y: a.y * scale, z: a.z * scale };
};

describe('toScreenAxes', () => {
  it('keeps the length for any orientation', () => {
    // Arrange
    const cases = Array.from({ length: SAMPLES }, () => ({
      a: randomAccel(30),
      angle: faker.helpers.arrayElement([0, 90, 180, 270, -90]),
    }));

    // Act
    const changed = cases.filter(
      ({ a, angle }) =>
        Math.abs(length(toScreenAxes(a, angle)) - length(a)) > 1e-9,
    );

    // Assert
    expect(changed).toEqual([]);
  });

  it('leaves portrait as is and maps device x to screen up in landscape', () => {
    // Arrange
    const a = randomAccel(30);

    // Act
    const portrait = toScreenAxes(a, 0);
    const landscape = toScreenAxes({ x: 1, y: 0, z: 0 }, 90);

    // Assert
    expect(portrait).toEqual(a);
    expect(landscape.x).toBeCloseTo(0, 12);
    expect(landscape.y).toBeCloseTo(1, 12);
  });
});

describe('highPassGravity', () => {
  it('leaves nothing of a constant gravity after a while', () => {
    // Arrange
    const gravity = accelOfLength(9.81);
    const frames = faker.number.int({ min: 600, max: 1200 });

    // Act
    const end = Array.from({ length: frames }).reduce(
      (filter: ReturnType<typeof highPassGravity>) =>
        highPassGravity(filter.gravity, gravity, EVENT_SECONDS),
      { gravity: { x: 0, y: 0, z: 0 }, linear: gravity },
    );

    // Assert
    expect(length(end.linear)).toBeLessThan(1e-3);
  });

  it('passes a sudden jolt through', () => {
    // Arrange
    const gravity = accelOfLength(9.81);
    const jolt = randomAccel(30);
    const withJolt = {
      x: gravity.x + jolt.x,
      y: gravity.y + jolt.y,
      z: gravity.z + jolt.z,
    };

    // Act
    const { linear } = highPassGravity(gravity, withJolt, EVENT_SECONDS);

    // Assert
    expect(length(linear)).toBeGreaterThan(length(jolt) * 0.9);
  });
});

describe('motionImpulse', () => {
  it('gives nothing below the threshold', () => {
    // Arrange
    const accel = accelOfLength(
      faker.number.float({ min: 0, max: MOTION_THRESHOLD }),
    );

    // Act
    const { strength } = motionImpulse(accel, EVENT_SECONDS);

    // Assert
    expect(strength).toBe(0);
  });

  it('stays within [0, MOTION_MAX_IMPULSE] for any event', () => {
    // Arrange
    const cases = Array.from({ length: SAMPLES }, () => ({
      accel: randomAccel(200),
      seconds: faker.number.float({ min: -1, max: 5 }),
    }));

    // Act
    const strengths = cases.map(
      ({ accel, seconds }) => motionImpulse(accel, seconds).strength,
    );

    // Assert
    const outside = strengths.filter((s) => s < 0 || s > MOTION_MAX_IMPULSE);
    expect(outside).toEqual([]);
  });

  it('never weakens as the jolt grows', () => {
    // Arrange
    const magnitudes = Array.from({ length: SAMPLES }, () =>
      faker.number.float({ min: 0, max: 60 }),
    ).sort((a, b) => a - b);

    // Act
    const strengths = magnitudes.map(
      (m) => motionImpulse({ x: m, y: 0, z: 0 }, EVENT_SECONDS).strength,
    );

    // Assert
    const drops = strengths.filter((s, i) => i > 0 && s < strengths[i - 1]);
    expect(drops).toEqual([]);
  });

  it('throws the contents against a sideways jolt', () => {
    // Arrange
    const angle = faker.number.float({ min: 0, max: 2 * Math.PI });
    const magnitude = faker.number.float({
      min: MOTION_THRESHOLD + 1,
      max: 30,
    });
    const accel = {
      x: Math.cos(angle) * magnitude,
      y: 0,
      z: Math.sin(angle) * magnitude,
    };

    // Act
    const { direction } = motionImpulse(accel, EVENT_SECONDS);

    // Assert
    const along = (direction?.x ?? 0) * accel.x + (direction?.z ?? 0) * accel.z;
    expect(along).toBeLessThan(0);
  });

  it('shakes with no direction for an up-down jolt', () => {
    // Arrange
    const up = faker.number.float({ min: MOTION_THRESHOLD + 1, max: 30 });

    // Act
    const { strength, direction } = motionImpulse(
      { x: 0, y: up, z: 0 },
      EVENT_SECONDS,
    );

    // Assert
    expect(strength).toBeGreaterThan(0);
    expect(direction).toBeNull();
  });
});

// A hand shakes the phone back and forth about this often.
const SHAKE_HZ = 3;
// Peak acceleration (m/s²) of a phone held in a walking hand.
const WALKING_PEAK = 2.5;

// Energy after `seconds` of shaking back and forth along a random sideways
// axis, peaking at `peak` m/s², sampled at 60 Hz and integrated as useShake
// does: the acceleration swings through zero, as a real shake's does.
const energyAfterShaking = (peak: number, seconds: number): number => {
  const angle = faker.number.float({ min: 0, max: 2 * Math.PI });
  const events = Math.round(seconds / EVENT_SECONDS);
  return Array.from({ length: events }, (_, i) =>
    Math.sin(2 * Math.PI * SHAKE_HZ * i * EVENT_SECONDS),
  ).reduce((state, swing) => {
    const accel = {
      x: Math.cos(angle) * peak * swing,
      y: 0,
      z: Math.sin(angle) * peak * swing,
    };
    const kicked = applyImpulse(state, motionImpulse(accel, EVENT_SECONDS));
    return decayShake(kicked, EVENT_SECONDS);
  }, SHAKE_AT_REST).energy;
};

describe('phone shaking over time', () => {
  it('reaches a storm within a second of vigorous shaking', () => {
    // Arrange
    const peak = faker.number.float({ min: 10, max: 20 });

    // Act
    const energy = energyAfterShaking(peak, 1);

    // Assert
    expect(energy).toBeGreaterThan(STRONG_SHAKE_ENERGY);
  });

  it('stays below a storm for a gentle shake, however long', () => {
    // Arrange
    const peak = MOTION_THRESHOLD + 2;
    const seconds = faker.number.float({ min: 1, max: 10 });

    // Act
    const energy = energyAfterShaking(peak, seconds);

    // Assert
    expect(energy).toBeGreaterThan(0);
    expect(energy).toBeLessThan(STRONG_SHAKE_ENERGY);
  });

  it('does nothing while the phone is only held or walked with', () => {
    // Arrange
    const peak = faker.number.float({ min: 0, max: WALKING_PEAK });
    const seconds = faker.number.float({ min: 0.1, max: 10 });

    // Act
    const energy = energyAfterShaking(peak, seconds);

    // Assert
    expect(energy).toBe(0);
  });
});
