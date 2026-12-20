'use client';

import { useEffect, useMemo } from 'react';
import { DEFAULT_HAT_COLOR } from '@/lib/card/palette';
import type { CharacterProps } from '@/lib/santa/characterSlot';
import { SantaBody } from './SantaBody';
import { SantaHead } from './SantaHead';
import { createSantaMaterials, disposeSantaMaterials } from './santaMaterials';
import { SANTA_SCALE } from './santaShape';

interface SantaProps extends CharacterProps {
  // A card picks it from the hat palette.
  hatColor?: string;
}

// ~17 primitives. The pivot group's origin is at his feet, so tilting it
// rocks him on the snow.
export const Santa = ({
  pivotRef,
  hatRef,
  snowCover,
  hatColor = DEFAULT_HAT_COLOR,
}: SantaProps) => {
  const materials = useMemo(
    () => createSantaMaterials(hatColor, snowCover),
    [hatColor, snowCover],
  );
  useEffect(() => () => disposeSantaMaterials(materials), [materials]);

  return (
    <group ref={pivotRef}>
      <group scale={SANTA_SCALE}>
        <SantaBody materials={materials} />
        <SantaHead materials={materials} hatRef={hatRef} />
      </group>
    </group>
  );
};
