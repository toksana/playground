'use client';

import { useMemo, useRef } from 'react';
import type { RefObject } from 'react';
import type { Group } from 'three/webgpu';
import type { ShakeState } from '@/lib/input/shakeImpulse';
import type { GlobeCharacterComponent } from '@/lib/santa/characterSlot';
import { SANTA_FEET } from '@/lib/santa/config';
import type { SantaRig } from '@/lib/santa/rig';
import { createSnowCoverUniform } from '@/lib/santa/snowCoverUniform';
import { useSantaRig } from '@/lib/santa/useSantaRig';

interface GlobeCharacterProps {
  Character: GlobeCharacterComponent;
  // Stepped here every frame; the snow reads it for collisions.
  rigRef: RefObject<SantaRig>;
  shake: RefObject<ShakeState>;
  hatColor: string;
}

// Stands a character on the globe's floor, in the centre, rocks it with
// the shake and lets snow settle on it.
export const GlobeCharacter = ({
  Character,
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
    </group>
  );
};
