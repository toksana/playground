'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { driftAt } from '@/lib/fireworks/cameraDrift';
import { clampStep } from '@/lib/fireworks/salvoClock';

// A slow sway around the burst point. Not mounted with reduced motion.
export const CameraDrift = () => {
  const time = useRef(0);

  useFrame(({ camera }, delta) => {
    time.current += clampStep(delta);
    const { x, y } = driftAt(time.current);
    camera.position.set(x, y, camera.position.z);
    camera.lookAt(0, 0, 0);
  });

  return null;
};
