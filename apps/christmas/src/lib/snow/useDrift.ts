'use client';

import { useEffect, useMemo } from 'react';
import { createDrift } from './driftField';
import type { Drift } from './driftField';

// One drift per (size, flake count), shared by the flakes and the ground.
// null size = the WebGL fallback, which fakes the drift.
export const useDrift = (size: number | null, particleCount: number): Drift => {
  const drift = useMemo(
    () => createDrift(size, particleCount),
    [size, particleCount],
  );
  useEffect(() => () => drift.dispose(), [drift]);
  return drift;
};
