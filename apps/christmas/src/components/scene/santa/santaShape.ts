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

// Left and right copies of the paired parts.
export const SIDES = [-1, 1] as const;
