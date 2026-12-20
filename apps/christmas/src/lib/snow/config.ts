// Single source of truth for numbers shared by JS and the TSL snow shaders.
// Units: world units (the globe is centred at the origin) and seconds.

export const GLOBE_RADIUS = 1;

// Half the edge of the octahedron a flake is drawn with.
export const FLAKE_SIZE = 0.005;

// Flake centres stay this far from the origin, so flakes never cut the glass.
export const SNOW_WALL_RADIUS = GLOBE_RADIUS - FLAKE_SIZE;

// The flat floor the drift grows on.
export const FLOOR_Y = -0.55;

// Where the floor plane meets the wall sphere.
export const FLOOR_RADIUS = Math.sqrt(SNOW_WALL_RADIUS ** 2 - FLOOR_Y ** 2);

// Each flake gets its own terminal fall speed from a hash of its index.
export const FALL_SPEED_MIN = 0.05;
export const FALL_SPEED_MAX = 0.13;

// How fast velocity relaxes towards terminal fall (1/s): the liquid's drag.
export const DRAG_PER_SECOND = 2.5;

// Swirl = curl of a noise field, scaled by shake energy.
export const SWIRL_FREQUENCY = 1.6;
export const SWIRL_SPEED = 1.4;
// Swirl strength when nobody shakes, so falling snow still drifts a little.
export const CALM_SWIRL = 0.06;
// How fast the swirl field drifts in time (1/s), so the flow doesn't freeze.
export const SWIRL_DRIFT = 0.35;
// Finite-difference step for the curl.
export const CURL_EPSILON = 0.05;

// World speed (units/s) of a full-strength sideways gust: a jolt throws the
// flakes across the globe before the swirl takes over.
export const WIND_SPEED = 1.2;

// Share of the normal velocity kept after bouncing off the glass.
export const WALL_RESTITUTION = 0.3;

// Spheres inside the globe (the character's proxies) flakes slide off.
// Fixed count: the compute pass checks every one, unused ones never hit.
export const MAX_OBSTACLES = 4;
// Share of the normal velocity kept after hitting one: barely any, so
// flakes slide down around it rather than bounce away.
export const OBSTACLE_RESTITUTION = 0.1;

// Upward speed range of a resting flake kicked up by a shake.
export const LIFT_SPEED_MIN = 0.4;
export const LIFT_SPEED_MAX = 1.1;

// A long frame (tab switch, GC) must not teleport flakes through the wall.
export const MAX_STEP_SECONDS = 1 / 20;

// Values of the per-flake state buffer.
export const FLAKE_FALLING = 0;
export const FLAKE_RESTING = 1;

// Drift heightmap: the square grid covers the floor disc.
export const HEIGHTMAP_EXTENT = FLOOR_RADIUS;

// Snow volume when every flake lies on the floor, whatever the particle
// count: about 0.05 of drift on average over the disc.
export const DRIFT_VOLUME = 0.11;

// Caps a cell where many flakes pile up, so the drift never fills the globe.
export const MAX_DRIFT_HEIGHT = 0.18;

// Near the glass the drift sinks to the floor over this share of the radius,
// so the raised snow never pokes through the sphere.
export const DRIFT_RIM_FADE = 0.12;

// 3×3 smoothing kernel of the blur pass; the weights sum to 1.
export const BLUR_CENTER = 4 / 16;
export const BLUR_EDGE = 2 / 16;
export const BLUR_CORNER = 1 / 16;

// Times the kernel runs per frame: three binomial blurs spread a bump over
// about three cells, enough to hide ~1.5 flakes per cell of count noise.
export const BLUR_PASSES = 3;

// Fake drift for the WebGL fallback (no atomics): a mound whose height
// follows a level in [0, 1] instead of the flakes.
// Peak of the mound at level 1, close to the real drift's average.
export const FAKE_DRIFT_HEIGHT = 0.07;
// Share of the floor radius over which the mound slopes down to the glass.
export const FAKE_DRIFT_SLOPE = 0.6;
// Calm seconds for the level to grow from 0 to 1, about one snowfall.
export const FAKE_DRIFT_FILL_SECONDS = 12;
// How fast a shake drains the level (1/s), so the mound drops visibly at once.
export const FAKE_DRIFT_DROP_PER_SECOND = 2;
// Cells per side the ground is built for when following the fake mound.
export const FAKE_DRIFT_RESOLUTION = 48;

// Erosion: a shake lifts resting flakes by how exposed their spot is.
// Energy above which a shake scours the drift instead of only blowing loose
// snow off crests. One Space press (0.45) stays below it.
export const STRONG_SHAKE_ENERGY = 0.6;
// Share of an exposed spot's snow a weak shake may lift.
export const LOOSE_SNOW_SHARE = 0.25;
// Share of sheltered snow (hollows, flat ground) a full-strength shake lifts.
export const SHELTERED_SNOW_SHARE = 0.3;
// Height above the neighbours' mean at which a crest is fully exposed.
export const EROSION_CREST_SCALE = 0.01;
// Slope (rise over run) at which a spot is fully exposed.
export const EROSION_SLOPE_SCALE = 0.3;
