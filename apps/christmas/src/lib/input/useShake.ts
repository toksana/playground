'use client';

import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { addImpulse, decayEnergy, KEY_IMPULSE } from './shakeImpulse';

const SHAKE_KEY = ' ';

// Space belongs to a focused control (button, link, field) when there is
// one; it shakes only when focus is on the page itself or the canvas.
const isShakeTarget = (target: EventTarget | null): boolean =>
  target === document.body || target instanceof HTMLCanvasElement;

// Shake energy in a ref: read every frame, never React state.
// Space adds an impulse (held = key repeat keeps shaking); slice 9 adds
// DeviceMotion and drag. Must be called inside <Canvas>.
export const useShake = (): RefObject<number> => {
  const energy = useRef(0);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== SHAKE_KEY || !isShakeTarget(event.target)) return;
      event.preventDefault();
      energy.current = addImpulse(energy.current, KEY_IMPULSE);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useFrame((_, delta) => {
    energy.current = decayEnergy(energy.current, delta);
  });

  return energy;
};
