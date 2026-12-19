'use client';

import type { RefObject } from 'react';
import type { Group } from 'three/webgpu';
import type { SantaMaterials } from './santaMaterials';
import {
  BEARD_RADIUS,
  BEARD_SCALE,
  BEARD_Y,
  BEARD_Z,
  BRIM_TUBE,
  EYE_OFFSET_X,
  EYE_RADIUS,
  EYE_Y,
  EYE_Z,
  HAT_HEIGHT,
  HAT_RADIUS,
  HAT_Y,
  HEAD_RADIUS,
  HEAD_Y,
  NOSE_RADIUS,
  NOSE_Y,
  NOSE_Z,
  POMPOM_RADIUS,
  RING_SEGMENTS,
  ROUND_SEGMENTS,
  SIDES,
  TINY_SEGMENTS,
  TUBE_SEGMENTS,
} from './santaShape';

interface SantaHeadProps {
  materials: SantaMaterials;
  hatRef: RefObject<Group | null>;
}

const Hat = ({ materials, hatRef }: SantaHeadProps) => (
  <group ref={hatRef} position-y={HAT_Y}>
    <mesh material={materials.fur} rotation-x={Math.PI / 2}>
      <torusGeometry
        args={[HAT_RADIUS, BRIM_TUBE, TUBE_SEGMENTS, RING_SEGMENTS]}
      />
    </mesh>
    <mesh material={materials.hat} position-y={HAT_HEIGHT / 2}>
      <coneGeometry args={[HAT_RADIUS, HAT_HEIGHT, ROUND_SEGMENTS]} />
    </mesh>
    <mesh material={materials.fur} position-y={HAT_HEIGHT}>
      <sphereGeometry
        args={[POMPOM_RADIUS, ROUND_SEGMENTS / 2, ROUND_SEGMENTS / 4]}
      />
    </mesh>
  </group>
);

const Face = ({ materials }: Pick<SantaHeadProps, 'materials'>) => (
  <>
    <mesh
      material={materials.fur}
      position={[0, BEARD_Y, BEARD_Z]}
      scale={BEARD_SCALE}
    >
      <sphereGeometry
        args={[BEARD_RADIUS, ROUND_SEGMENTS, ROUND_SEGMENTS / 2]}
      />
    </mesh>
    <mesh material={materials.skin} position={[0, NOSE_Y, NOSE_Z]}>
      <sphereGeometry args={[NOSE_RADIUS, TINY_SEGMENTS, TINY_SEGMENTS]} />
    </mesh>
    {SIDES.map((side) => (
      <mesh
        key={side}
        material={materials.leather}
        position={[side * EYE_OFFSET_X, EYE_Y, EYE_Z]}
      >
        <sphereGeometry args={[EYE_RADIUS, TINY_SEGMENTS, TINY_SEGMENTS]} />
      </mesh>
    ))}
  </>
);

// Head, beard, nose, eyes and the hat on its own pivot: 8 meshes.
export const SantaHead = ({ materials, hatRef }: SantaHeadProps) => (
  <>
    <mesh material={materials.skin} position-y={HEAD_Y}>
      <sphereGeometry
        args={[HEAD_RADIUS, ROUND_SEGMENTS, ROUND_SEGMENTS / 2]}
      />
    </mesh>
    <Face materials={materials} />
    <Hat materials={materials} hatRef={hatRef} />
  </>
);
