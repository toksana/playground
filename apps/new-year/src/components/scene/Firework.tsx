'use client';

import { useEffect, useMemo, useRef } from 'react';
import type { Mesh } from 'three/webgpu';
import { createFireworkSimulation } from '@/lib/fireworks/fireworkCompute';
import { createSparkMaterial } from '@/lib/fireworks/sparkMaterial';
import { Rocket } from './Rocket';
import { useSalvo } from './useSalvo';

interface FireworkProps {
  count: number;
}

export const Firework = ({ count }: FireworkProps) => {
  const simulation = useMemo(() => createFireworkSimulation(count), [count]);
  const material = useMemo(() => createSparkMaterial(simulation), [simulation]);
  const rocket = useRef<Mesh>(null);

  useEffect(() => () => simulation.dispose(), [simulation]);
  useEffect(() => () => material.dispose(), [material]);
  useSalvo(simulation, rocket);

  return (
    <>
      {/* One sprite, `count` instances placed by the shader: culling by
          the sprite's own bounds would hide the whole firework. */}
      <sprite count={count} material={material} frustumCulled={false} />
      <Rocket ref={rocket} />
    </>
  );
};
