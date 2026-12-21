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

// Camera framing: the box the camera keeps in view, whatever the aspect.
export const SCENE_TOP_Y = GLASS_RADIUS;
export const SCENE_BOTTOM_Y = BASE_BOTTOM_Y;
export const SCENE_CENTER_Y = (SCENE_TOP_Y + SCENE_BOTTOM_Y) / 2;
export const SCENE_HALF_HEIGHT = (SCENE_TOP_Y - SCENE_BOTTOM_Y) / 2;
export const SCENE_HALF_WIDTH = BASE_FOOT_RADIUS;
// The front of the foot is this much closer to the camera than the centre.
export const SCENE_HALF_DEPTH = BASE_FOOT_RADIUS;
// Air around the box, as a share of the fitted distance.
export const FRAME_MARGIN = 1.12;
// Upright phones fit the base by width; less air there makes the globe
// bigger. Between the two aspects the margin blends, so rotating doesn't jump.
export const PORTRAIT_FRAME_MARGIN = 1.02;
export const PORTRAIT_ASPECT = 0.75;
export const LANDSCAPE_ASPECT = 1;
// The camera looks down on the globe a little, so the drift shows.
export const CAMERA_ELEVATION_RADIANS = 0.12;

// Plaque: a gold strip curved along the front of the cove.
export const PLAQUE_WIDTH = 0.75;
export const PLAQUE_HEIGHT = 0.18;
// Gap between the plaque and the wood, so they never z-fight.
export const PLAQUE_STAND_OFF = 0.004;
export const DEFAULT_PLAQUE_TEXT = 'Merry Christmas';

// Glass shading. Fresnel: how sharply the rim brightens towards grazing.
export const GLASS_FRESNEL_POWER = 3;
// Pale icy blue the rim reflects, and how much of it at full grazing.
export const GLASS_RIM_COLOR = '#cfe3ff';
export const GLASS_RIM_STRENGTH = 0.55;
// The moon's highlight: shininess (higher = smaller) and brightness.
export const GLASS_SHININESS = 600;
export const GLASS_HIGHLIGHT_STRENGTH = 1.6;
// Around and down the sphere.
export const GLASS_WIDTH_SEGMENTS = 96;
export const GLASS_HEIGHT_SEGMENTS = 64;

// Lens: how far (world units) the glass pulls what is behind it towards
// the centre at the rim; zero facing the camera. Reads as a ball lens
// magnifying the inside more towards its edge.
export const GLASS_LENS_STRENGTH = 0.22;
// Red bends a little less and blue a little more: a faint colour fringe.
// Flakes are a few pixels wide; much more splits them into RGB dots.
export const GLASS_CHROMA = 0.02;
// Cool tint of what is seen through the glass.
export const GLASS_TINT = '#eef4ff';
