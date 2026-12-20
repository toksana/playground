import { FLOOR_Y } from '@/lib/snow/config';
import type { Vec3 } from './proxySpheres';

// Numbers of the Santa rig. Units: world units, radians and seconds.

// Longest step one spring substep may take, so stiff springs stay stable
// on slow frames.
export const MAX_SPRING_STEP_SECONDS = 1 / 120;

// Tilt (rad) past which a standing Santa counts as wobbling.
export const WOBBLE_ANGLE = 0.04;
// A wobbling Santa is still again once below this tilt with no shaking.
export const SETTLED_ANGLE = 0.01;
// Tilt past which he can't recover and falls over. Below what one Space
// press reaches (~0.3), above what quick repeated presses do (~0.7).
export const FALL_ANGLE = 0.6;
// Calm seconds a fallen Santa lies before he gets back up.
export const GET_UP_CALM_SECONDS = 1.5;
// Calm seconds after which a standing Santa is snowed in up to the waist.
export const BURY_CALM_SECONDS = 30;
// How long shaking himself off lasts: the hop and the shiver fit inside.
export const SHAKE_OFF_SECONDS = 0.9;

// Body tilt spring: a weighted toy that rocks a few times and stands still.
export const TILT_FREQUENCY_HZ = 1;
export const TILT_DAMPING_RATIO = 0.2;
// Getting up he barely overshoots: the normal spring would swing him
// past FALL_ANGLE on the other side.
export const GET_UP_DAMPING_RATIO = 0.7;

// Hat spring: follows the body's tilt a little late, so it whips.
export const HAT_FREQUENCY_HZ = 3;
export const HAT_DAMPING_RATIO = 0.2;

// Tilt rate (rad/s) one unit of energy rise kicks the body with.
export const KICK_PER_ENERGY = 6;

// Tilt of Santa lying on the snow; the ground stops him there.
export const FALLEN_ANGLE = 1.4;

// Feet to pompom, in world units: a bit under half the globe's radius.
export const SANTA_HEIGHT = 0.45;

// Where his feet stand: the centre of the globe's floor.
export const SANTA_FEET: Vec3 = { x: 0, y: FLOOR_Y, z: 0 };

// Snow on Santa: a cover in [0, 1] that whitens his up-facing surfaces.
// Calm seconds for the cover to grow from bare to full.
export const SNOW_COVER_FILL_SECONDS = 10;
// Cover lost per second at full shake energy; weaker shakes lose less.
export const SNOW_COVER_SHAKE_OFF_PER_SECOND = 3;

// Snow mound while he is buried, as a share in [0, 1] of its full height.
// Seconds to grow from nothing to his waist.
export const MOUND_RISE_SECONDS = 6;
// Seconds to collapse from full when he shakes it off: almost at once.
export const MOUND_COLLAPSE_SECONDS = 0.25;

// Shaking himself off: a hop out of the mound and a wiggle about his axis.
// Upward speed (world units/s) and gravity: about 0.08 high, landing in
// ~0.47 s, well inside SHAKE_OFF_SECONDS.
export const HOP_SPEED = 0.7;
export const HOP_GRAVITY = 3;
// The wiggle: turns back and forth this fast, fading to 0 by the end.
export const SHIVER_FREQUENCY_HZ = 6;
export const SHIVER_ANGLE = 0.35;

// Snow puff off his shoulders when he shakes it off: small lumps thrown up
// and out, slowed by the liquid, falling back to the floor.
export const PUFF_COUNT = 40;
// Upward and outward launch speeds (world units/s).
export const PUFF_UP_SPEED_MIN = 0.35;
export const PUFF_UP_SPEED_MAX = 0.8;
export const PUFF_OUT_SPEED_MIN = 0.15;
export const PUFF_OUT_SPEED_MAX = 0.45;
// Gravity and drag in the liquid: lumps float down rather than drop.
export const PUFF_GRAVITY = 1.5;
export const PUFF_DRAG_PER_SECOND = 1.5;
// Seconds a lump lives before it melts away, if it hasn't landed.
export const PUFF_LIFE_MIN = 0.6;
export const PUFF_LIFE_MAX = 1.4;
