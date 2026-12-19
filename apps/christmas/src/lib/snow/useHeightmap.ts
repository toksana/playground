'use client';

import { useEffect, useMemo } from 'react';
import { createHeightmap } from './heightmapCompute';
import type { Heightmap } from './heightmapCompute';

// One heightmap per (size, flake count), shared by the flakes and the ground.
// null size = the WebGL fallback, which has no atomics.
export const useHeightmap = (
  size: number | null,
  particleCount: number,
): Heightmap | null => {
  const heightmap = useMemo(
    () => (size === null ? null : createHeightmap(size, particleCount)),
    [size, particleCount],
  );
  useEffect(() => () => heightmap?.dispose(), [heightmap]);
  return heightmap;
};
