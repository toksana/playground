import type { Vec2 } from '@/lib/santa/spring';
import {
  DRAG_CALM_SPEED,
  DRAG_IMPULSE_PER_SCREEN,
  DRAG_MAX_IMPULSE,
  DRAG_MIN_EVENT_SECONDS,
  DRAG_TILT_PER_SCREEN,
  MAX_DRAG_TILT,
} from './config';
import type { Impulse } from './shakeImpulse';

// A pointer drag as world input. Pixel deltas are screen-space, y down.

export interface PixelDelta {
  dx: number;
  dy: number;
}

// The camera looks at the globe from the front: right on screen is +x,
// down on screen is towards the camera, +z.
export const screenToWorld = ({ dx, dy }: PixelDelta): Vec2 => ({
  x: dx,
  z: dy,
});

const screens = (pixels: number, viewportMinPx: number): number =>
  viewportMinPx > 0 ? pixels / viewportMinPx : 0;

// The glass moved by `delta` in `deltaSeconds`: only the speed above
// DRAG_CALM_SPEED shakes it, and the contents are thrown the other way.
export const dragImpulse = (
  delta: PixelDelta,
  deltaSeconds: number,
  viewportMinPx: number,
): Impulse => {
  const distance = screens(Math.hypot(delta.dx, delta.dy), viewportMinPx);
  const seconds = Math.max(deltaSeconds, DRAG_MIN_EVENT_SECONDS);
  const fast = Math.max(0, distance - DRAG_CALM_SPEED * seconds);
  const strength = Math.min(DRAG_MAX_IMPULSE, fast * DRAG_IMPULSE_PER_SCREEN);
  const moved = screenToWorld(delta);
  return { strength, direction: { x: -moved.x, z: -moved.z } };
};

// Tilt (x, z) the globe leans towards for a drag `offset` from its start:
// it follows the finger, up to MAX_DRAG_TILT.
export const dragTiltTarget = (
  offset: PixelDelta,
  viewportMinPx: number,
): Vec2 => {
  const world = screenToWorld(offset);
  const length = Math.hypot(world.x, world.z);
  if (length === 0) return { x: 0, z: 0 };
  const tilt = Math.min(
    MAX_DRAG_TILT,
    screens(length, viewportMinPx) * DRAG_TILT_PER_SCREEN,
  );
  return { x: (world.x / length) * tilt, z: (world.z / length) * tilt };
};
