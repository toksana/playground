import { uniform } from 'three/tsl';
import { Color, Vector3 } from 'three/webgpu';
import type { UniformNode } from 'three/webgpu';
import { brightnessFor } from './brightness';
import type { FireworkConfig } from './config';
import type { Palette } from './palettes';

export interface FireworkUniforms {
  // Seconds since the last burst; negative before the first one.
  time: UniformNode<'float', number>;
  // Colours of the current sparks (see palettes.ts).
  hot: UniformNode<'color', Color>;
  main: UniformNode<'color', Color>;
  accent: UniformNode<'color', Color>;
  ember: UniformNode<'color', Color>;
  // This frame's step, already clamped.
  delta: UniformNode<'float', number>;
  // Where the shell bursts.
  origin: UniformNode<'vec3', Vector3>;
  // Seconds after the burst at which the shape is held.
  holdAfter: UniformNode<'float', number>;
  // Seconds after the burst at which the first sparks start to fall.
  decayAfter: UniformNode<'float', number>;
  decayStagger: UniformNode<'float', number>;
  decaySeconds: UniformNode<'float', number>;
  fadeInSeconds: UniformNode<'float', number>;
  // 1 = reduced motion: sparks start on the drawing instead of the shell.
  isCalm: UniformNode<'float', number>;
  springStiffness: UniformNode<'float', number>;
  dampingRatio: UniformNode<'float', number>;
  burstSpeed: UniformNode<'float', number>;
  freeShare: UniformNode<'float', number>;
  freeSeconds: UniformNode<'float', number>;
  gravity: UniformNode<'float', number>;
  windX: UniformNode<'float', number>;
  airDrag: UniformNode<'float', number>;
  turbulence: UniformNode<'float', number>;
  turbulenceScale: UniformNode<'float', number>;
  sparkSize: UniformNode<'float', number>;
  streak: UniformNode<'float', number>;
  maxStreak: UniformNode<'float', number>;
  sparkBrightness: UniformNode<'float', number>;
  flickerAmount: UniformNode<'float', number>;
  flickerHz: UniformNode<'float', number>;
}

// Before the first launch: far before any burst, so nothing shows.
export const HIDDEN_TIME = -1e6;

export const createUniforms = (): FireworkUniforms => ({
  time: uniform(HIDDEN_TIME),
  hot: uniform(new Color()),
  main: uniform(new Color()),
  accent: uniform(new Color()),
  ember: uniform(new Color()),
  delta: uniform(0),
  origin: uniform(new Vector3()),
  holdAfter: uniform(0),
  decayAfter: uniform(0),
  decayStagger: uniform(0),
  decaySeconds: uniform(1),
  fadeInSeconds: uniform(0),
  isCalm: uniform(0),
  springStiffness: uniform(0),
  dampingRatio: uniform(0),
  burstSpeed: uniform(0),
  freeShare: uniform(0),
  freeSeconds: uniform(0),
  gravity: uniform(0),
  windX: uniform(0),
  airDrag: uniform(0),
  turbulence: uniform(0),
  turbulenceScale: uniform(0),
  sparkSize: uniform(0),
  streak: uniform(0),
  maxStreak: uniform(0),
  sparkBrightness: uniform(0),
  flickerAmount: uniform(0),
  flickerHz: uniform(0),
});

// Copies the tuning into the uniforms; cheap, so it runs every frame.
export const syncUniforms = (
  u: FireworkUniforms,
  c: FireworkConfig,
  count: number,
): void => {
  u.holdAfter.value = c.burstSeconds;
  u.decayAfter.value = c.burstSeconds + c.holdSeconds;
  u.decayStagger.value = c.decayStagger;
  u.decaySeconds.value = c.decaySeconds;
  u.fadeInSeconds.value = c.fadeInSeconds;
  u.springStiffness.value = c.springStiffness;
  u.dampingRatio.value = c.dampingRatio;
  u.burstSpeed.value = c.burstSpeed;
  u.freeShare.value = c.freeShare;
  u.freeSeconds.value = c.freeSeconds;
  u.gravity.value = c.gravity;
  u.windX.value = c.windX;
  u.airDrag.value = c.airDrag;
  u.turbulence.value = c.turbulence;
  u.turbulenceScale.value = c.turbulenceScale;
  u.sparkSize.value = c.sparkSize;
  u.streak.value = c.streak;
  u.maxStreak.value = c.maxStreak;
  u.sparkBrightness.value = brightnessFor(count, c.sparkBrightness);
  u.flickerAmount.value = c.flickerAmount;
  u.flickerHz.value = c.flickerHz;
};

export const setPaletteUniforms = (u: FireworkUniforms, p: Palette): void => {
  u.hot.value.set(p.hot);
  u.main.value.set(p.main);
  u.accent.value.set(p.accent);
  u.ember.value.set(p.ember);
};
