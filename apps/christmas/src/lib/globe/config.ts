import { FLOOR_RADIUS, FLOOR_Y, GLOBE_RADIUS } from '@/lib/snow/config';

// Numbers of the globe's glass, base and plaque. Units: world units.

export const GLASS_RADIUS = GLOBE_RADIUS;

// The base's collar rises this far above the floor, so its top hides the
// edge of the snow disc and the cut edge of the glass.
export const BASE_COLLAR_HEIGHT = 0.03;
export const BASE_TOP_Y = FLOOR_Y + BASE_COLLAR_HEIGHT;

// The glass is a sphere cut where it enters the collar.
export const GLASS_CUT_RADIUS = Math.sqrt(GLASS_RADIUS ** 2 - BASE_TOP_Y ** 2);
// Polar angle from the top of the sphere down to the cut.
export const GLASS_THETA_LENGTH = Math.acos(BASE_TOP_Y / GLASS_RADIUS);

// How far the collar reaches past the glass outside, and over the snow
// disc inside.
export const BASE_LIP = 0.03;
export const BASE_RIM_RADIUS = GLASS_CUT_RADIUS + BASE_LIP;
export const BASE_INNER_RADIUS = FLOOR_RADIUS - BASE_LIP;

export const BASE_HEIGHT = 0.45;
export const BASE_BOTTOM_Y = BASE_TOP_Y - BASE_HEIGHT;
// The widest point: the foot band the base stands on.
export const BASE_FOOT_RADIUS = 1.05;
export const BASE_FOOT_HEIGHT = 0.07;
// Small bevel stepping in from the foot band to the cove.
export const BASE_BEVEL = 0.04;
// Vertical band under the rim.
export const BASE_RIM_BAND = 0.05;
// Points along the concave cove between the bevel and the rim band.
export const BASE_COVE_SEGMENTS = 12;
// Around the axis.
export const BASE_LATHE_SEGMENTS = 96;
