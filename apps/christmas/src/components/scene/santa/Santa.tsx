'use client';

import { useEffect, useMemo } from 'react';
import { SANTA_HEIGHT } from '@/lib/santa/config';
import type { CharacterProps } from '@/lib/santa/characterSlot';
import { SantaBody } from './SantaBody';
import { SantaHead } from './SantaHead';
import {
  createSantaMaterials,
  DEFAULT_HAT_COLOR,
  disposeSantaMaterials,
} from './santaMaterials';
import { MODEL_HEIGHT } from './santaShape';

const SANTA_SCALE = SANTA_HEIGHT / MODEL_HEIGHT;

interface SantaProps extends CharacterProps {
  // Slice 11's card picks it from a palette.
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
