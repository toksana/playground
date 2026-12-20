'use client';

import { useCallback, useRef } from 'react';
import type { RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Vec2 } from '@/lib/santa/spring';
import { applyImpulse, decayShake, SHAKE_AT_REST } from './shakeImpulse';
import type { Impulse, ShakeState } from './shakeImpulse';
import { useDragShake } from './useDragShake';
import { useKeyShake } from './useKeyShake';
import { useMotionShake } from './useMotionShake';
import { useStartShake } from './useStartShake';

// The one shake state snow, Santa and sound read, in a ref: read every
// frame, never React state. Space, drag, phone motion and the intro's
// Shake button feed it; a drag also writes where the globe should tilt
// into `dragTilt`. Inside <Canvas> only.
export const useShake = (dragTilt: RefObject<Vec2>): RefObject<ShakeState> => {
  const shake = useRef<ShakeState>(SHAKE_AT_REST);
  const apply = useCallback((impulse: Impulse) => {
    shake.current = applyImpulse(shake.current, impulse);
  }, []);

  useKeyShake(apply);
  useDragShake(apply, dragTilt);
  useStartShake(apply);
  useMotionShake(apply);

  useFrame((_, delta) => {
    shake.current = decayShake(shake.current, delta);
  });

  return shake;
};
