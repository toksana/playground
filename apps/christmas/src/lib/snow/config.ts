// Single source of truth for numbers shared by JS and the TSL snow shaders.
// Units: world units (the globe is centred at the origin) and seconds.

export const GLOBE_RADIUS = 1;

// Half the edge of the octahedron a flake is drawn with.
export const FLAKE_SIZE = 0.005;

// Flake centres stay this far from the origin, so flakes never cut the glass.
export const SNOW_WALL_RADIUS = GLOBE_RADIUS - FLAKE_SIZE;

// Flat floor until the heightmap drifts land (slice 4).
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

// Share of the normal velocity kept after bouncing off the glass.
export const WALL_RESTITUTION = 0.3;

// Upward speed range of a resting flake kicked up by a shake.
export const LIFT_SPEED_MIN = 0.4;
export const LIFT_SPEED_MAX = 1.1;

// A long frame (tab switch, GC) must not teleport flakes through the wall.
export const MAX_STEP_SECONDS = 1 / 20;

// Values of the per-flake state buffer.
export const FLAKE_FALLING = 0;
export const FLAKE_RESTING = 1;
