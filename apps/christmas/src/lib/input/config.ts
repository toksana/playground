// Numbers of the shake input. Units: energy in [0, 1], wind in world
// units per second (before the snow's WIND_SPEED scale), seconds.

// Energy halves every this many seconds once shaking stops.
export const ENERGY_HALF_LIFE_SECONDS = 0.6;

// Below this the globe counts as calm, so decay ends at an exact 0.
export const ENERGY_EPSILON = 0.001;

// One Space press.
export const KEY_IMPULSE = 0.45;

// Wind added per unit of impulse strength along its direction.
export const WIND_PER_IMPULSE = 1;
// Longest wind vector: hard shakes don't fling the snow through the glass.
export const MAX_WIND = 1;
// The wind is a short gust: it fades faster than the swirl.
export const WIND_HALF_LIFE_SECONDS = 0.25;
// Below this length the wind is snapped to an exact 0.
export const WIND_EPSILON = 0.001;
