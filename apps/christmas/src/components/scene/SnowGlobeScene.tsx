'use client';

import { useShake } from '@/lib/input/useShake';
import { PlaceholderGlobe } from './PlaceholderGlobe';
import { SnowParticles } from './SnowParticles';

interface SnowGlobeSceneProps {
  particleCount: number;
}

// Owns the shake energy so snow (and later Santa and sound) share one input.
export const SnowGlobeScene = ({ particleCount }: SnowGlobeSceneProps) => {
  const energy = useShake();

  return (
    <>
      <PlaceholderGlobe />
      <SnowParticles count={particleCount} energy={energy} />
    </>
  );
};
