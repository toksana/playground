'use client';

import { useEffect, useMemo } from 'react';
import type { RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { FLAKE_SIZE } from '@/lib/snow/config';
import { createSnowMaterial } from '@/lib/snow/snowMaterial';
import type { Heightmap } from '@/lib/snow/heightmapCompute';
import { createSnowSimulation } from '@/lib/snow/snowCompute';
import { asWebGPURenderer } from '@/lib/three/asWebGPURenderer';

// Octahedron subdivision level: 0 = 8 faces, enough for a flake this small.
const FLAKE_DETAIL = 0;

interface SnowParticlesProps {
  count: number;
  heightmap: Heightmap | null;
  energy: RefObject<number>;
}

export const SnowParticles = ({
  count,
  heightmap,
  energy,
}: SnowParticlesProps) => {
  // A quality downgrade brings a new count and heightmap: new buffers and a
  // fresh snowfall.
  const simulation = useMemo(
    () => createSnowSimulation(count, heightmap),
    [count, heightmap],
  );
  const material = useMemo(
    () => createSnowMaterial(simulation.positions),
    [simulation],
  );

  useEffect(() => () => simulation.dispose(), [simulation]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ gl }, delta) => {
    simulation.step(asWebGPURenderer(gl), energy.current, delta);
  });

  return (
    // The geometry is one flake at the origin; the shader moves the instances,
    // so culling by its bounding sphere would hide the whole snowfall.
    <mesh count={count} material={material} frustumCulled={false}>
      <octahedronGeometry args={[FLAKE_SIZE, FLAKE_DETAIL]} />
    </mesh>
  );
};
