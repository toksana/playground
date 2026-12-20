'use client';

import { useEffect } from 'react';
import { KEY_IMPULSE } from './config';
import type { Impulse } from './shakeImpulse';

const SHAKE_KEY = ' ';

// Space belongs to a focused control (button, link, field) when there is
// one; it shakes only when focus is on the page itself or the canvas.
const isShakeTarget = (target: EventTarget | null): boolean =>
  target === document.body || target instanceof HTMLCanvasElement;

// Space shakes with no direction; held, key repeat keeps shaking.
// `apply` must be stable.
export const useKeyShake = (apply: (impulse: Impulse) => void): void => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== SHAKE_KEY || !isShakeTarget(event.target)) return;
      event.preventDefault();
      apply({ strength: KEY_IMPULSE, direction: null });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [apply]);
};
