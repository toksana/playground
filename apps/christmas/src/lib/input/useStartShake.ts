'use client';

import { useEffect } from 'react';
import { useGlobeStore } from '@/store/useGlobeStore';
import { KEY_IMPULSE } from './config';
import type { Impulse } from './shakeImpulse';

// Tapping the intro's Shake button shakes the globe once, like Space.
// `apply` must be stable.
export const useStartShake = (apply: (impulse: Impulse) => void): void => {
  useEffect(
    () =>
      useGlobeStore.subscribe((state, previous) => {
        if (previous.phase === 'intro' && state.phase === 'playing') {
          apply({ strength: KEY_IMPULSE, direction: null });
        }
      }),
    [apply],
  );
};
