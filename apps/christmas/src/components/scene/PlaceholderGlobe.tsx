'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three/webgpu';

const RADIUS = 1;
const DETAIL = 3;
const SPIN_RADIANS_PER_SECOND = 0.15;

// Temporary: proves the render loop runs until the real globe lands.
export const PlaceholderGlobe = () => {
  const mesh = useRef<Mesh>(null);

  useFrame((_, delta) => {
    if (mesh.current)
      mesh.current.rotation.y += delta * SPIN_RADIANS_PER_SECOND;
  });

  return (
    <mesh ref={mesh}>
      <icosahedronGeometry args={[RADIUS, DETAIL]} />
      <meshBasicNodeMaterial
        color="#cfe8ff"
        wireframe
        transparent
        opacity={0.35}
      />
    </mesh>
  );
};
