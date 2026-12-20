import { SANTA_HEIGHT } from '@/lib/santa/config';
import type { MoundShape } from '@/lib/santa/moundProfile';
import type { Sphere } from '@/lib/santa/proxySpheres';
import type { PuffOrigin } from '@/lib/santa/snowPuff';

// Santa's proportions in model units: feet at 0, about 1.2 to the pompom.
// Santa.tsx scales the whole figure to SANTA_HEIGHT.

// Segments of the round parts: smooth enough at a fifth of the screen.
export const ROUND_SEGMENTS = 20;
export const RING_SEGMENTS = 24;
// Around a torus tube and along a capsule's caps.
export const TUBE_SEGMENTS = 8;
export const CAP_SEGMENTS = 6;
// Eyes and nose are a few pixels wide.
export const TINY_SEGMENTS = 8;

export const BODY_RADIUS = 0.24;
export const BODY_LENGTH = 0.18;
export const BODY_Y = 0.37;

export const BOOT_RADIUS = 0.1;
export const BOOT_SCALE = [1, 0.6, 1.35] as const;
export const BOOT_OFFSET_X = 0.11;
export const BOOT_Y = 0.05;
export const BOOT_Z = 0.03;

export const BELT_Y = 0.3;
export const BELT_TUBE = 0.03;
export const BUCKLE_SIZE = [0.09, 0.07, 0.03] as const;

export const ARM_RADIUS = 0.065;
export const ARM_LENGTH = 0.2;
export const ARM_OFFSET_X = 0.26;
export const ARM_Y = 0.45;
// Arms hang down and out from the shoulders (rad).
export const ARM_SPREAD = 0.5;
export const MITTEN_RADIUS = 0.07;
export const MITTEN_OFFSET_X = 0.33;
export const MITTEN_Y = 0.32;

export const HEAD_RADIUS = 0.14;
export const HEAD_Y = 0.79;
export const BEARD_RADIUS = 0.13;
export const BEARD_SCALE = [1, 1.1, 0.7] as const;
export const BEARD_Y = 0.72;
export const BEARD_Z = 0.07;
export const NOSE_RADIUS = 0.03;
export const NOSE_Y = 0.8;
export const NOSE_Z = HEAD_RADIUS;
export const EYE_RADIUS = 0.018;
export const EYE_OFFSET_X = 0.05;
export const EYE_Y = 0.85;
// Sunk a little into the head so they sit on its curve.
export const EYE_Z = 0.12;

// The hat's pivot sits on the brim, so it bends from where it is worn.
export const HAT_Y = 0.88;
export const BRIM_TUBE = 0.04;
export const HAT_RADIUS = 0.13;
export const HAT_HEIGHT = 0.25;
export const POMPOM_RADIUS = 0.045;

export const MODEL_HEIGHT = HAT_Y + HAT_HEIGHT + POMPOM_RADIUS;

export const SANTA_SCALE = SANTA_HEIGHT / MODEL_HEIGHT;

// Snow mound he gets buried in: its flat top just under the beard, so
// only his head and hat show over the drift, wide enough to swallow the
// mittens, sloping out to the floor.
const MOUND_TOP_Y = BEARD_Y - BEARD_RADIUS * BEARD_SCALE[1];
const MOUND_TOP_RADIUS = MITTEN_OFFSET_X + MITTEN_RADIUS + 0.02;
const MOUND_BASE_RADIUS = 0.9;

// The same mound in world units, for the lathe.
export const SANTA_MOUND: MoundShape = {
  baseRadius: MOUND_BASE_RADIUS * SANTA_SCALE,
  topRadius: MOUND_TOP_RADIUS * SANTA_SCALE,
  height: MOUND_TOP_Y * SANTA_SCALE,
};

// Where the snow puffs off when he shakes it off: a ring round his
// shoulders, in world units relative to his feet.
export const SANTA_SHOULDERS: PuffOrigin = {
  y: ARM_Y * SANTA_SCALE,
  radius: ARM_OFFSET_X * SANTA_SCALE,
};

// Left and right copies of the paired parts.
export const SIDES = [-1, 1] as const;

// Balls the snow slides off, upright, in model units: boots, round body
// with the arms, head with the beard, hat. They hug the parts loosely, so
// flakes never show through him.
const PROXY_SPHERES_MODEL: readonly Sphere[] = [
  { center: { x: 0, y: 0.1, z: BOOT_Z }, radius: 0.22 },
  { center: { x: 0, y: BODY_Y + 0.03, z: 0 }, radius: 0.33 },
  { center: { x: 0, y: HEAD_Y, z: 0.02 }, radius: 0.17 },
  { center: { x: 0, y: HAT_Y + 0.12, z: 0 }, radius: 0.13 },
];

// The same balls in world units, relative to his feet.
export const SANTA_PROXY_SPHERES: readonly Sphere[] = PROXY_SPHERES_MODEL.map(
  ({ center, radius }) => ({
    center: {
      x: center.x * SANTA_SCALE,
      y: center.y * SANTA_SCALE,
      z: center.z * SANTA_SCALE,
    },
    radius: radius * SANTA_SCALE,
  }),
);
