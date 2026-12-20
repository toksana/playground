import type { Vec3 } from '@/lib/santa/proxySpheres';
import {
  GRAVITY_TIME_CONSTANT_SECONDS,
  MOTION_IMPULSE_PER_ACCEL_SECOND,
  MOTION_MAX_IMPULSE,
  MOTION_MIN_HORIZONTAL_SHARE,
  MOTION_THRESHOLD,
} from './config';
import type { Impulse } from './shakeImpulse';

// Phone acceleration as world input. Device axes: x to the right of the
// screen, y to its top, z out of it towards the user.

const DEG_TO_RAD = Math.PI / 180;

const length = ({ x, y, z }: Vec3): number => Math.hypot(x, y, z);

// Device x/y turned into screen x/y for a screen rotated by
// `orientationDeg` (screen.orientation.angle); z is unchanged.
export const toScreenAxes = (a: Vec3, orientationDeg: number): Vec3 => {
  const angle = orientationDeg * DEG_TO_RAD;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return { x: a.x * cos - a.y * sin, y: a.x * sin + a.y * cos, z: a.z };
};

export interface GravityFilter {
  gravity: Vec3;
  // Acceleration with the gravity estimate taken out.
  linear: Vec3;
}

// Low-pass gravity out of acceleration including gravity, for devices
// whose `acceleration` is null; what's left is the shake.
export const highPassGravity = (
  gravity: Vec3,
  withGravity: Vec3,
  deltaSeconds: number,
): GravityFilter => {
  const blend =
    1 - Math.exp(-Math.max(0, deltaSeconds) / GRAVITY_TIME_CONSTANT_SECONDS);
  const next = {
    x: gravity.x + (withGravity.x - gravity.x) * blend,
    y: gravity.y + (withGravity.y - gravity.y) * blend,
    z: gravity.z + (withGravity.z - gravity.z) * blend,
  };
  const linear = {
    x: withGravity.x - next.x,
    y: withGravity.y - next.y,
    z: withGravity.z - next.z,
  };
  return { gravity: next, linear };
};

// Screen-space acceleration → impulse. The phone held upright faces the
// camera like the globe: screen x is world x, out of the screen world +z.
// The contents are thrown against the acceleration.
export const motionImpulse = (accel: Vec3, deltaSeconds: number): Impulse => {
  const magnitude = length(accel);
  const excess = Math.max(0, magnitude - MOTION_THRESHOLD);
  const strength = Math.min(
    MOTION_MAX_IMPULSE,
    excess * MOTION_IMPULSE_PER_ACCEL_SECOND * Math.max(0, deltaSeconds),
  );
  const horizontal = Math.hypot(accel.x, accel.z);
  const isSideways =
    magnitude > 0 && horizontal >= magnitude * MOTION_MIN_HORIZONTAL_SHARE;
  return {
    strength,
    direction: isSideways ? { x: -accel.x, z: -accel.z } : null,
  };
};
