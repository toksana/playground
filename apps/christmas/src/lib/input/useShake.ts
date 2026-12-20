'use client';

import { useCallback, useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { KEY_IMPULSE } from './config';
import { applyImpulse, decayShake, SHAKE_AT_REST } from './shakeImpulse';
import type { Impulse, ShakeState } from './shakeImpulse';

const SHAKE_KEY = ' ';

// Space belongs to a focused control (button, link, field) when there is
// one; it shakes only when focus is on the page itself or the canvas.
const isShakeTarget = (target: EventTarget | null): boolean =>
  target === document.body || target instanceof HTMLCanvasElement;

// Shake state in a ref: read every frame, never React state.
// Space adds an impulse (held = key repeat keeps shaking); slice 9 adds
// DeviceMotion and drag. Must be called inside <Canvas>.
export const useShake = (): RefObject<ShakeState> => {
  const shake = useRef<ShakeState>(SHAKE_AT_REST);
  const apply = useCallback((impulse: Impulse) => {
    shake.current = applyImpulse(shake.current, impulse);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== SHAKE_KEY || !isShakeTarget(event.target)) return;
      event.preventDefault();
      apply({ strength: KEY_IMPULSE, direction: null });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [apply]);

  useFrame((_, delta) => {
    shake.current = decayShake(shake.current, delta);
  });

  return shake;
};
