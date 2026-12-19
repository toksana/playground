'use client';

import type { SantaMaterials } from './santaMaterials';
import {
  ARM_LENGTH,
  ARM_OFFSET_X,
  ARM_RADIUS,
  ARM_SPREAD,
  ARM_Y,
  BELT_TUBE,
  BELT_Y,
  BODY_LENGTH,
  BODY_RADIUS,
  BODY_Y,
  BOOT_OFFSET_X,
  BOOT_RADIUS,
  BOOT_SCALE,
  BOOT_Y,
  BOOT_Z,
  BUCKLE_SIZE,
  CAP_SEGMENTS,
  MITTEN_OFFSET_X,
  MITTEN_RADIUS,
  MITTEN_Y,
  RING_SEGMENTS,
  ROUND_SEGMENTS,
  SIDES,
  TUBE_SEGMENTS,
} from './santaShape';

interface PartsProps {
  materials: SantaMaterials;
}

interface SideProps extends PartsProps {
  // -1 = his right (screen left), 1 = his left.
  side: -1 | 1;
}

const Boot = ({ side, materials }: SideProps) => (
  <mesh
    material={materials.leather}
    position={[side * BOOT_OFFSET_X, BOOT_Y, BOOT_Z]}
    scale={BOOT_SCALE}
  >
    <sphereGeometry args={[BOOT_RADIUS, ROUND_SEGMENTS, ROUND_SEGMENTS / 2]} />
  </mesh>
);

const Arm = ({ side, materials }: SideProps) => (
  <>
    <mesh
      material={materials.suit}
      position={[side * ARM_OFFSET_X, ARM_Y, 0]}
      rotation-z={side * ARM_SPREAD}
    >
      <capsuleGeometry
        args={[ARM_RADIUS, ARM_LENGTH, CAP_SEGMENTS, ROUND_SEGMENTS / 2]}
      />
    </mesh>
    <mesh
      material={materials.leather}
      position={[side * MITTEN_OFFSET_X, MITTEN_Y, 0]}
    >
      <sphereGeometry
        args={[MITTEN_RADIUS, ROUND_SEGMENTS / 2, ROUND_SEGMENTS / 4]}
      />
    </mesh>
  </>
);

const Belt = ({ materials }: PartsProps) => (
  <group position-y={BELT_Y}>
    <mesh material={materials.leather} rotation-x={Math.PI / 2}>
      <torusGeometry
        args={[BODY_RADIUS, BELT_TUBE, TUBE_SEGMENTS, RING_SEGMENTS]}
      />
    </mesh>
    <mesh material={materials.gold} position-z={BODY_RADIUS + BELT_TUBE / 2}>
      <boxGeometry args={BUCKLE_SIZE} />
    </mesh>
  </group>
);

// Boots, round suit, belt with buckle, arms with mittens: 9 meshes.
export const SantaBody = ({ materials }: PartsProps) => (
  <>
    {SIDES.map((side) => (
      <Boot key={side} side={side} materials={materials} />
    ))}
    <mesh material={materials.suit} position-y={BODY_Y}>
      <capsuleGeometry
        args={[BODY_RADIUS, BODY_LENGTH, CAP_SEGMENTS, ROUND_SEGMENTS]}
      />
    </mesh>
    <Belt materials={materials} />
    {SIDES.map((side) => (
      <Arm key={side} side={side} materials={materials} />
    ))}
  </>
);
