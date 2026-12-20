'use client';

import { useMemo, useRef } from 'react';
import type { RefObject } from 'react';
import type { Group } from 'three/webgpu';
import type { ShakeState } from '@/lib/input/shakeImpulse';
import type { GlobeCharacterComponent } from '@/lib/santa/characterSlot';
import type { MoundShape } from '@/lib/santa/moundProfile';
import type { PuffOrigin } from '@/lib/santa/snowPuff';
import { SANTA_FEET } from '@/lib/santa/config';
import type { SantaRig } from '@/lib/santa/rig';
import { createSnowCoverUniform } from '@/lib/santa/snowCoverUniform';
import { useSantaRig } from '@/lib/santa/useSantaRig';
import { SnowMound } from './santa/SnowMound';
import { SnowPuff } from './santa/SnowPuff';

interface GlobeCharacterProps {
  Character: GlobeCharacterComponent;
  // The snow mound the character gets buried in after a long calm.
  mound: MoundShape;
  // Where the snow puffs off when it shakes itself free.
  shoulders: PuffOrigin;
  // Stepped here every frame; the snow reads it for collisions.
  rigRef: RefObject<SantaRig>;
  shake: RefObject<ShakeState>;
  hatColor: string;
}

// Stands a character on the globe's floor, in the centre, rocks it with
// the shake, lets snow settle on it and buries it after a long calm.
export const GlobeCharacter = ({
  Character,
  mound,
  shoulders,
  rigRef,
  shake,
  hatColor,
}: GlobeCharacterProps) => {
  const pivotRef = useRef<Group>(null);
  const hatRef = useRef<Group>(null);
  const snowCover = useMemo(() => createSnowCoverUniform(), []);
  useSantaRig(rigRef, shake, { pivotRef, hatRef }, snowCover.set);

  return (
    <group position={[SANTA_FEET.x, SANTA_FEET.y, SANTA_FEET.z]}>
      <Character
        pivotRef={pivotRef}
        hatRef={hatRef}
        snowCover={snowCover.node}
        hatColor={hatColor}
      />
      <SnowMound shape={mound} rigRef={rigRef} />
      <SnowPuff origin={shoulders} rigRef={rigRef} />
    </group>
  );
};
