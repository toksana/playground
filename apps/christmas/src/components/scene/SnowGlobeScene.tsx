'use client';

import { useRef } from 'react';
import { useShake } from '@/lib/input/useShake';
import { SANTA_FEET } from '@/lib/santa/config';
import { proxySpheresAt } from '@/lib/santa/proxySpheres';
import { createSantaRig } from '@/lib/santa/rig';
import type { SantaRig } from '@/lib/santa/rig';
import { useDrift } from '@/lib/snow/useDrift';
import { GlobeCharacter } from './GlobeCharacter';
import { SceneLights } from './SceneLights';
import { SnowGround } from './SnowGround';
import { SnowParticles } from './SnowParticles';
import { GlassDome } from './globe/GlassDome';
import { GlobeBase } from './globe/GlobeBase';
import { Santa } from './santa/Santa';
import { SANTA_PROXY_SPHERES } from './santa/santaShape';

interface SnowGlobeSceneProps {
  particleCount: number;
  // Cells per side of the drift heightmap; null = fake drift (WebGL fallback).
  heightmapSize: number | null;
}

// Owns the shake so snow, Santa (and later sound) share one input,
// and Santa's rig so the snow slides off him wherever he leans.
export const SnowGlobeScene = ({
  particleCount,
  heightmapSize,
}: SnowGlobeSceneProps) => {
  const shake = useShake();
  const drift = useDrift(heightmapSize, particleCount);
  const santaRigRef = useRef<SantaRig>(createSantaRig());
  const santaSpheres = () =>
    proxySpheresAt(SANTA_PROXY_SPHERES, santaRigRef.current.body, SANTA_FEET);

  return (
    <>
      <SceneLights />
      <GlobeBase />
      <SnowGround field={drift.field} />
      {/* Before the snow: its frame steps the rig the snow then reads. */}
      <GlobeCharacter Character={Santa} rigRef={santaRigRef} shake={shake} />
      <SnowParticles
        count={particleCount}
        drift={drift}
        shake={shake}
        obstacles={santaSpheres}
      />
      <GlassDome />
    </>
  );
};
