'use client';

import { useEffect } from 'react';
import type { Vec3 } from '@/lib/santa/proxySpheres';
import { useGlobeStore } from '@/store/useGlobeStore';
import { MOTION_MAX_EVENT_SECONDS } from './config';
import { highPassGravity, motionImpulse, toScreenAxes } from './motionImpulse';
import type { Impulse } from './shakeImpulse';

const MS_PER_SECOND = 1000;
const NO_ACCEL: Vec3 = { x: 0, y: 0, z: 0 };

const toVec3 = (a: DeviceMotionEventAcceleration | null): Vec3 | null =>
  a?.x == null || a.y == null || a.z == null
    ? null
    : { x: a.x, y: a.y, z: a.z };

const screenAngle = (): number => screen.orientation?.angle ?? 0;

// Seconds since the previous event, capped; 0 for the first one.
const createEventClock = () => {
  let lastMs: number | null = null;
  return (timeStampMs: number): number => {
    const elapsed = lastMs === null ? 0 : timeStampMs - lastMs;
    lastMs = timeStampMs;
    return Math.min(MOTION_MAX_EVENT_SECONDS, elapsed / MS_PER_SECOND);
  };
};

// Acceleration without gravity: as the device reports it, or with gravity
// filtered out here where it only reports acceleration including gravity.
const createLinearAccel = () => {
  let gravity = NO_ACCEL;
  return (event: DeviceMotionEvent, seconds: number): Vec3 | null => {
    const withGravity = toVec3(event.accelerationIncludingGravity);
    const filtered =
      withGravity === null
        ? null
        : highPassGravity(gravity, withGravity, seconds);
    gravity = filtered?.gravity ?? gravity;
    return toVec3(event.acceleration) ?? filtered?.linear ?? null;
  };
};

// Shaking the phone shakes the globe, once the intro allowed motion.
// `apply` must be stable.
export const useMotionShake = (apply: (impulse: Impulse) => void): void => {
  const isMotionOn = useGlobeStore((s) => s.isMotionOn);

  useEffect(() => {
    if (!isMotionOn) return;
    const secondsSinceLast = createEventClock();
    const linearAccel = createLinearAccel();

    const onMotion = (event: DeviceMotionEvent) => {
      const seconds = secondsSinceLast(event.timeStamp);
      const linear = linearAccel(event, seconds);
      if (linear === null) return;
      apply(motionImpulse(toScreenAxes(linear, screenAngle()), seconds));
    };

    window.addEventListener('devicemotion', onMotion);
    return () => window.removeEventListener('devicemotion', onMotion);
  }, [isMotionOn, apply]);
};
