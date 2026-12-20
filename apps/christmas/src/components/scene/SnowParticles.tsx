'use client';

import { useEffect, useMemo } from 'react';
import type { RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ShakeState } from '@/lib/input/shakeImpulse';
import type { Sphere } from '@/lib/santa/proxySpheres';
import { FLAKE_SIZE } from '@/lib/snow/config';
import { createSnowMaterial } from '@/lib/snow/snowMaterial';
import type { Drift } from '@/lib/snow/driftField';
import { createSnowSimulation } from '@/lib/snow/snowCompute';
import { asWebGPURenderer } from '@/lib/three/asWebGPURenderer';

// Octahedron subdivision level: 0 = 8 faces, enough for a flake this small.
const FLAKE_DETAIL = 0;

interface SnowParticlesProps {
  count: number;
  drift: Drift;
  shake: RefObject<ShakeState>;
  // Spheres the flakes slide off, read every frame before the step.
  obstacles: () => readonly Sphere[];
}

export const SnowParticles = ({
  count,
  drift,
  shake,
  obstacles,
}: SnowParticlesProps) => {
  // A quality downgrade brings a new count and drift: new buffers and a
  // fresh snowfall.
  const simulation = useMemo(
    () => createSnowSimulation(count, drift),
    [count, drift],
  );
  const material = useMemo(
    () => createSnowMaterial(simulation.positions),
    [simulation],
  );

  useEffect(() => () => simulation.dispose(), [simulation]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ gl }, delta) => {
    simulation.setObstacles(obstacles());
    simulation.step(asWebGPURenderer(gl), shake.current.energy, delta);
  });

  return (
    // The geometry is one flake at the origin; the shader moves the instances,
    // so culling by its bounding sphere would hide the whole snowfall.
    <mesh count={count} material={material} frustumCulled={false}>
      <octahedronGeometry args={[FLAKE_SIZE, FLAKE_DETAIL]} />
    </mesh>
  );
};
