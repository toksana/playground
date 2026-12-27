// Starting values of every tunable number; ?debug edits a live copy (tuning.ts).
// Units: world units (the camera looks at the origin) and seconds.

export interface FireworkConfig {
  // Phase lengths. Each spark starts its decay up to `decayStagger` late.
  ascentSeconds: number;
  burstSeconds: number;
  holdSeconds: number;
  decaySeconds: number;
  decayStagger: number;
  // Sparks light up over this long, so the burst is not a single flash.
  fadeInSeconds: number;
  // burst/hold: a = k (target - p) - 2 zeta sqrt(k) v.
  springStiffness: number;
  dampingRatio: number;
  // Outward speed of the burst impulse, world units per second.
  burstSpeed: number;
  // Share of sparks that skip the drawing and just fly off, and how long
  // they glow after the burst.
  freeShare: number;
  freeSeconds: number;
  // decay: a = gravity + wind - drag v.
  gravity: number;
  windX: number;
  airDrag: number;
  // Swirling air in the burst and the decay: push and size of the swirls.
  turbulence: number;
  turbulenceScale: number;
  // Sprite size in world units.
  sparkSize: number;
  // Sparks stretch along their flight: extra length per unit of speed, and
  // the longest one in spark sizes.
  streak: number;
  maxStreak: number;
  // Light of one spark at the reference count (see brightness.ts).
  sparkBrightness: number;
  // hold: brightness swings this much around 1, each spark in its own phase.
  flickerAmount: number;
  flickerHz: number;
  // Glow around bright sparks: amount, width in [0, 1], and the light a
  // pixel needs before it glows.
  bloomStrength: number;
  bloomRadius: number;
  bloomThreshold: number;
  // Sampling: sideways spread off the line and depth spread, world units.
  lineSpread: number;
  depthSpread: number;
  tapRadius: number;
}

export const FIREWORK_CONFIG: Readonly<FireworkConfig> = {
  ascentSeconds: 1.2,
  burstSeconds: 0.8,
  holdSeconds: 1.0,
  decaySeconds: 2.5,
  decayStagger: 0.4,
  fadeInSeconds: 0.35,
  // sqrt(60) ≈ 7.7 rad/s: with zeta 0.8 it settles in about 0.6 s, inside
  // the burst, with a small overshoot.
  springStiffness: 60,
  dampingRatio: 0.8,
  burstSpeed: 6,
  freeShare: 0.2,
  freeSeconds: 1.8,
  gravity: -2.8,
  windX: 0.35,
  airDrag: 1.2,
  turbulence: 2.6,
  turbulenceScale: 1.6,
  sparkSize: 0.045,
  streak: 0.6,
  maxStreak: 5,
  sparkBrightness: 0.16,
  flickerAmount: 0.35,
  flickerHz: 7,
  bloomStrength: 0.5,
  bloomRadius: 0.3,
  bloomThreshold: 0.1,
  lineSpread: 0.07,
  depthSpread: 0.15,
  tapRadius: 0.25,
};

// A long frame (tab switch, GC) must not throw the sparks away.
export const MAX_STEP_SECONDS = 1 / 30;

// Camera: on the z axis, looking at the origin, where the shell bursts.
export const CAMERA_FOV = 50;
export const CAMERA_DISTANCE = 12;

// Share of the visible sky the drawing is fitted into, and where it sits:
// a little above the middle, as fireworks do.
export const SKY_SAFE_WIDTH = 0.82;
export const SKY_SAFE_HEIGHT = 0.6;
export const SKY_CENTER_SHIFT = 0.08;

// World units per pad unit at most: a tiny doodle stays a small firework.
export const MAX_DRAWING_SCALE = 9;
