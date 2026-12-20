import type { Vec2 } from './spring';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

// A ball standing in for part of the character in snow collisions.
export interface Sphere {
  center: Vec3;
  radius: number;
}

// Turns a point relative to the feet by the rig's tilt, as the pivot
// group does: Euler XYZ (tilt.z, 0, -tilt.x), so a lean along +x / +z
// moves the top towards +x / +z.
export const tiltPoint = ({ x, y, z }: Vec3, tilt: Vec2): Vec3 => {
  const [cosB, sinB] = [Math.cos(-tilt.x), Math.sin(-tilt.x)];
  const [cosA, sinA] = [Math.cos(tilt.z), Math.sin(tilt.z)];
  const x1 = x * cosB - y * sinB;
  const y1 = x * sinB + y * cosB;
  return { x: x1, y: y1 * cosA - z * sinA, z: y1 * sinA + z * cosA };
};

// `spheres` are given upright with their centres relative to the feet;
// returns them tilted and standing at `feet`.
export const proxySpheresAt = (
  spheres: readonly Sphere[],
  tilt: Vec2,
  feet: Vec3,
): Sphere[] =>
  spheres.map(({ center, radius }) => {
    const turned = tiltPoint(center, tilt);
    return {
      center: {
        x: feet.x + turned.x,
        y: feet.y + turned.y,
        z: feet.z + turned.z,
      },
      radius,
    };
  });
