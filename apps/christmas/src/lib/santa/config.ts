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
