'use client';

import { useRef } from 'react';
import type { Group } from 'three/webgpu';
import type { GlobeCharacterComponent } from '@/lib/santa/characterSlot';
import { FLOOR_Y } from '@/lib/snow/config';

interface GlobeCharacterProps {
  Character: GlobeCharacterComponent;
}

// Stands a character on the globe's floor, in the centre.
export const GlobeCharacter = ({ Character }: GlobeCharacterProps) => {
  const pivotRef = useRef<Group>(null);
  const hatRef = useRef<Group>(null);

  return (
    <group position-y={FLOOR_Y}>
      <Character pivotRef={pivotRef} hatRef={hatRef} />
    </group>
  );
};
