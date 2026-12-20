'use client';

import { useRef } from 'react';
import type { RefObject } from 'react';
import type { Group } from 'three/webgpu';
import type { GlobeCharacterComponent } from '@/lib/santa/characterSlot';
import { useSantaRig } from '@/lib/santa/useSantaRig';
import { FLOOR_Y } from '@/lib/snow/config';

interface GlobeCharacterProps {
  Character: GlobeCharacterComponent;
  energy: RefObject<number>;
}

// Stands a character on the globe's floor, in the centre, and rocks it
// with the shake.
export const GlobeCharacter = ({ Character, energy }: GlobeCharacterProps) => {
  const pivotRef = useRef<Group>(null);
  const hatRef = useRef<Group>(null);
  useSantaRig(energy, { pivotRef, hatRef });

  return (
    <group position-y={FLOOR_Y}>
      <Character pivotRef={pivotRef} hatRef={hatRef} />
    </group>
  );
};
