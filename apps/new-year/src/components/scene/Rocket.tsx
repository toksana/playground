'use client';

import { useMemo } from 'react';
import type { Ref } from 'react';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import type { Mesh } from 'three/webgpu';

const ROCKET_RADIUS = 0.06;
const ROCKET_COLOR = '#fff4e0';

interface RocketProps {
  ref: Ref<Mesh>;
}

// The shell on its way up; useSalvo moves it and hides it at the burst.
export const Rocket = ({ ref }: RocketProps) => {
  const material = useMemo(
    () => new MeshBasicNodeMaterial({ color: ROCKET_COLOR }),
    [],
  );

  return (
    <mesh ref={ref} material={material} visible={false}>
      <sphereGeometry args={[ROCKET_RADIUS, 8, 8]} />
    </mesh>
  );
};
