import { Vector3 } from 'three/webgpu';
import type { Mesh, WebGPURenderer } from 'three/webgpu';
import { normalize } from '@/lib/drawing/normalize';
import { sampleStrokes } from '@/lib/drawing/sampleStrokes';
import type { Stroke } from '@/lib/drawing/types';
import type { FireworkSimulation } from '@/lib/fireworks/fireworkCompute';
import type { ClockTick, SalvoClock } from '@/lib/fireworks/salvoClock';
import { paletteAt } from '@/lib/fireworks/palettes';
import { skyFrameFor } from '@/lib/fireworks/skyFrame';
import { ascentProgress, burstStart } from '@/lib/fireworks/timeline';
import { tuning } from '@/lib/fireworks/tuning';
import { useSkyStore } from '@/store/useSkyStore';

// Visible sky at the burst distance, world units.
export interface View {
  width: number;
  height: number;
}

const origin = new Vector3();

export const burstOrigin = (view: View): Vector3 => {
  const { center } = skyFrameFor(view.width, view.height);
  return origin.set(center.x, center.y, 0);
};

// Fits the launched drawing to the sky and uploads it as spark targets.
export const aimSalvo = (
  simulation: FireworkSimulation,
  strokes: readonly Stroke[],
  view: View,
): void => {
  const sky = normalize(strokes, skyFrameFor(view.width, view.height));
  const options = {
    spread: tuning.lineSpread,
    depth: tuning.depthSpread,
    tapRadius: tuning.tapRadius,
  };
  const targets = sampleStrokes(sky, simulation.count, options, Math.random);
  simulation.setTargets(targets);
};

// The shell rises from below the screen to the burst point.
export const placeRocket = (
  rocket: Mesh | null,
  { t, isDone }: SalvoClock,
  view: View,
): void => {
  if (rocket === null) return;
  const isRising = !isDone && t < burstStart(tuning);
  rocket.visible = isRising;
  if (!isRising) return;
  const top = burstOrigin(view);
  const bottom = -view.height / 2;
  rocket.position.set(
    top.x,
    bottom + (top.y - bottom) * ascentProgress(t, tuning),
    0,
  );
};

export const applyTick = (
  { clock, step, events }: ClockTick,
  simulation: FireworkSimulation,
  renderer: WebGPURenderer,
  view: View,
): void => {
  const { markFading, markDone, salvo } = useSkyStore.getState();
  if (events.includes('burst')) {
    simulation.burst(renderer, burstOrigin(view), paletteAt(salvo.palette));
  }
  // Also during the ascent: the last salvo's sparks are still falling then.
  if (step > 0) simulation.step(renderer, step);
  if (events.includes('fading')) markFading(clock.id);
  if (events.includes('done')) {
    simulation.hide();
    markDone(clock.id);
  }
};
