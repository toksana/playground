'use client';

import { useShake } from '@/lib/input/useShake';
import { useDrift } from '@/lib/snow/useDrift';
import { GlobeCharacter } from './GlobeCharacter';
import { PlaceholderGlobe } from './PlaceholderGlobe';
import { SceneLights } from './SceneLights';
import { SnowGround } from './SnowGround';
import { SnowParticles } from './SnowParticles';
import { Santa } from './santa/Santa';

interface SnowGlobeSceneProps {
  particleCount: number;
  // Cells per side of the drift heightmap; null = fake drift (WebGL fallback).
  heightmapSize: number | null;
}

// Owns the shake energy so snow, Santa (and later sound) share one input.
export const SnowGlobeScene = ({
  particleCount,
  heightmapSize,
}: SnowGlobeSceneProps) => {
  const energy = useShake();
  const drift = useDrift(heightmapSize, particleCount);

  return (
    <>
      <SceneLights />
      <PlaceholderGlobe />
      <SnowGround field={drift.field} />
      <GlobeCharacter Character={Santa} energy={energy} />
      <SnowParticles count={particleCount} drift={drift} energy={energy} />
    </>
  );
};
