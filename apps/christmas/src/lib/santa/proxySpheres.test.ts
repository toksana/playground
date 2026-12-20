import { faker } from '@faker-js/faker';
import { Euler, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { proxySpheresAt, tiltPoint } from './proxySpheres';
import type { Sphere, Vec3 } from './proxySpheres';
import type { Vec2 } from './spring';

const SAMPLES = 200;
const EPSILON = 1e-9;
const NO_TILT: Vec2 = { x: 0, z: 0 };

const randomVec3 = (min = -1, max = 1): Vec3 => ({
  x: faker.number.float({ min, max }),
  y: faker.number.float({ min, max }),
  z: faker.number.float({ min, max }),
});
const randomTilt = (): Vec2 => ({
  x: faker.number.float({ min: -1.5, max: 1.5 }),
  z: faker.number.float({ min: -1.5, max: 1.5 }),
});
const randomSpheres = (): Sphere[] =>
  Array.from({ length: faker.number.int({ min: 1, max: 6 }) }, () => ({
    center: randomVec3(-0.2, 0.5),
    radius: faker.number.float({ min: 0.01, max: 0.2 }),
  }));

const distance = (a: Vec3, b: Vec3): number =>
  Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

describe('tiltPoint', () => {
  it('turns points exactly as the pivot group rotation does', () => {
    // Arrange
    const cases = Array.from({ length: SAMPLES }, () => ({
      point: randomVec3(),
      tilt: randomTilt(),
    }));

    // Act
    const errors = cases.map(({ point, tilt }) => {
      const expected = new Vector3(point.x, point.y, point.z).applyEuler(
        new Euler(tilt.z, 0, -tilt.x),
      );
      return distance(tiltPoint(point, tilt), expected);
    });

    // Assert
    expect(errors.filter((e) => e > EPSILON)).toEqual([]);
  });

  it('leans the top towards +x and +z for positive tilts', () => {
    // Arrange
    const top: Vec3 = { x: 0, y: 1, z: 0 };
    const lean = faker.number.float({ min: 0.01, max: 1.5 });

    // Act
    const towardsX = tiltPoint(top, { x: lean, z: 0 });
    const towardsZ = tiltPoint(top, { x: 0, z: lean });

    // Assert
    expect(towardsX.x).toBeGreaterThan(0);
    expect(towardsX.y).toBeLessThan(1);
    expect(towardsZ.z).toBeGreaterThan(0);
    expect(towardsZ.y).toBeLessThan(1);
  });
});

describe('proxySpheresAt', () => {
  it('stands the upright spheres on the feet when not tilted', () => {
    // Arrange
    const spheres = randomSpheres();
    const feet = randomVec3();

    // Act
    const placed = proxySpheresAt(spheres, NO_TILT, feet);

    // Assert
    expect(placed).toEqual(
      spheres.map(({ center, radius }) => ({
        center: {
          x: center.x + feet.x,
          y: center.y + feet.y,
          z: center.z + feet.z,
        },
        radius,
      })),
    );
  });

  it('keeps count, radii and distance to the feet for any tilt', () => {
    // Arrange
    const cases = Array.from({ length: SAMPLES }, () => ({
      spheres: randomSpheres(),
      tilt: randomTilt(),
      feet: randomVec3(),
    }));

    // Act
    const wrong = cases.filter(({ spheres, tilt, feet }) => {
      const placed = proxySpheresAt(spheres, tilt, feet);
      return (
        placed.length !== spheres.length ||
        placed.some(
          (s, i) =>
            s.radius !== spheres[i].radius ||
            Math.abs(
              distance(s.center, feet) -
                distance(spheres[i].center, { x: 0, y: 0, z: 0 }),
            ) > EPSILON,
        )
      );
    });

    // Assert
    expect(wrong).toEqual([]);
  });

  it('returns nothing for no spheres', () => {
    // Arrange
    const tilt = randomTilt();

    // Act
    const placed = proxySpheresAt([], tilt, randomVec3());

    // Assert
    expect(placed).toEqual([]);
  });
});
