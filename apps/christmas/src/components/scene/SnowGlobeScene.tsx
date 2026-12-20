'use client';

import { useRef } from 'react';
import { useShakeSound } from '@/lib/audio/useShakeSound';
import { useShake } from '@/lib/input/useShake';
import { SANTA_FEET } from '@/lib/santa/config';
import { proxySpheresAt } from '@/lib/santa/proxySpheres';
import { createSantaRig } from '@/lib/santa/rig';
import type { SantaRig } from '@/lib/santa/rig';
import type { Vec2 } from '@/lib/santa/spring';
import { useDrift } from '@/lib/snow/useDrift';
import {
  selectHatColor,
  selectPlaqueText,
  useGlobeStore,
} from '@/store/useGlobeStore';
import { GlobeCharacter } from './GlobeCharacter';
import { SceneLights } from './SceneLights';
import { ShakeTilt } from './ShakeTilt';
import { SnowGround } from './SnowGround';
import { SnowParticles } from './SnowParticles';
import { GlassDome } from './globe/GlassDome';
import { GlobeBase } from './globe/GlobeBase';
import { Santa } from './santa/Santa';
import {
  SANTA_MOUND,
  SANTA_PROXY_SPHERES,
  SANTA_SHOULDERS,
} from './santa/santaShape';

interface SnowGlobeSceneProps {
  particleCount: number;
  // Cells per side of the drift heightmap; null = fake drift (WebGL fallback).
  heightmapSize: number | null;
}

// Owns the shake so snow, Santa and sound share one input, the
// drag's tilt of the whole globe, and Santa's rig so the snow slides off
// him wherever he leans. The card's name and hat come from the store.
export const SnowGlobeScene = ({
  particleCount,
  heightmapSize,
}: SnowGlobeSceneProps) => {
  const dragTilt = useRef<Vec2>({ x: 0, z: 0 });
  const shake = useShake(dragTilt);
  const drift = useDrift(heightmapSize, particleCount);
  const santaRigRef = useRef<SantaRig>(createSantaRig());
  useShakeSound(shake, santaRigRef);
  // Strings, so typing in the card rebuilds only when the text changes.
  const hatColor = useGlobeStore(selectHatColor);
  const plaqueText = useGlobeStore(selectPlaqueText);
  const santaSpheres = () =>
    proxySpheresAt(SANTA_PROXY_SPHERES, santaRigRef.current.body, SANTA_FEET);

  return (
    <>
      <SceneLights />
      <ShakeTilt target={dragTilt}>
        <GlobeBase plaqueText={plaqueText} />
        <SnowGround field={drift.field} />
        {/* Before the snow: its frame steps the rig the snow then reads. */}
        <GlobeCharacter
          Character={Santa}
          mound={SANTA_MOUND}
          shoulders={SANTA_SHOULDERS}
          rigRef={santaRigRef}
          shake={shake}
          hatColor={hatColor}
        />
        <SnowParticles
          count={particleCount}
          drift={drift}
          shake={shake}
          obstacles={santaSpheres}
        />
        <GlassDome />
      </ShakeTilt>
    </>
  );
};
