'use client';

import { useShake } from '@/lib/input/useShake';
import { useHeightmap } from '@/lib/snow/useHeightmap';
import { PlaceholderGlobe } from './PlaceholderGlobe';
import { SnowParticles } from './SnowParticles';

interface SnowGlobeSceneProps {
  particleCount: number;
  // Cells per side of the drift; null = no real drift (WebGL fallback).
  heightmapSize: number | null;
}

// Owns the shake energy so snow (and later Santa and sound) share one input.
export const SnowGlobeScene = ({
  particleCount,
  heightmapSize,
}: SnowGlobeSceneProps) => {
  const energy = useShake();
  const heightmap = useHeightmap(heightmapSize, particleCount);

  return (
    <>
      <PlaceholderGlobe />
      <SnowParticles
        count={particleCount}
        heightmap={heightmap}
        energy={energy}
      />
    </>
  );
};
