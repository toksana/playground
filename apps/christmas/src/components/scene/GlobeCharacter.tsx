'use client';

import { useMemo, useRef } from 'react';
import type { RefObject } from 'react';
import type { Group } from 'three/webgpu';
import type { GlobeCharacterComponent } from '@/lib/santa/characterSlot';
import { createSnowCoverUniform } from '@/lib/santa/snowCoverUniform';
import { useSantaRig } from '@/lib/santa/useSantaRig';
import { FLOOR_Y } from '@/lib/snow/config';

interface GlobeCharacterProps {
  Character: GlobeCharacterComponent;
  energy: RefObject<number>;
}

// Stands a character on the globe's floor, in the centre, rocks it with
// the shake and lets snow settle on it.
export const GlobeCharacter = ({ Character, energy }: GlobeCharacterProps) => {
  const pivotRef = useRef<Group>(null);
  const hatRef = useRef<Group>(null);
  const snowCover = useMemo(() => createSnowCoverUniform(), []);
  useSantaRig(energy, { pivotRef, hatRef }, snowCover.set);

  return (
    <group position-y={FLOOR_Y}>
      <Character
        pivotRef={pivotRef}
        hatRef={hatRef}
        snowCover={snowCover.node}
      />
    </group>
  );
};
