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

// Drag. Distances are in "screens": pixels over the viewport's short side,
// so a phone and a desktop feel the same.
// Drag speed (screens/s) below which moving the globe doesn't shake it.
export const DRAG_CALM_SPEED = 0.6;
// Impulse per screen dragged above that speed.
export const DRAG_IMPULSE_PER_SCREEN = 1.2;
// Most impulse one pointer event adds, so one jumpy event can't max it.
export const DRAG_MAX_IMPULSE = 0.3;
// Shortest gap assumed between two pointer events.
export const DRAG_MIN_EVENT_SECONDS = 0.001;
// Globe tilt (rad) per screen dragged from where the drag started, and the
// most it tilts.
export const DRAG_TILT_PER_SCREEN = 0.4;
export const MAX_DRAG_TILT = 0.1;
// Spring the globe follows the finger with and rocks back on release.
export const DRAG_TILT_FREQUENCY_HZ = 2.5;
export const DRAG_TILT_DAMPING_RATIO = 0.35;

// Phone motion. Acceleration in m/s², without gravity.
// Below this the phone is only being held or walked with.
export const MOTION_THRESHOLD = 3;
// Impulse per m/s² above the threshold, per second it lasts: about a
// second of real shaking reaches a storm, as holding Space does.
export const MOTION_IMPULSE_PER_ACCEL_SECOND = 0.5;
// Most impulse one motion event adds.
export const MOTION_MAX_IMPULSE = 0.3;
// A jolt counts as sideways when at least this share of it is horizontal;
// otherwise (up and down) it shakes with no direction.
export const MOTION_MIN_HORIZONTAL_SHARE = 0.5;
// Time constant of the gravity estimate, for devices that only report
// acceleration including gravity.
export const GRAVITY_TIME_CONSTANT_SECONDS = 0.5;
// Longest gap between motion events counted as one step.
export const MOTION_MAX_EVENT_SECONDS = 0.1;
