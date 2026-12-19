import { float, smoothstep, uniform, vec2 } from 'three/tsl';
import type { Node } from 'three/webgpu';
import {
  FAKE_DRIFT_HEIGHT,
  FAKE_DRIFT_RESOLUTION,
  FAKE_DRIFT_SLOPE,
  FLOOR_RADIUS,
} from './config';
import { stepFakeDrift } from './fakeDrift';
import { createHeightmap, driftHeightAt } from './heightmapCompute';
import type { Heightmap } from './heightmapCompute';

// The snow surface the flakes rest on and the ground follows.
export interface DriftField {
  // Drift height above FLOOR_Y under (x, z).
  heightAt: (x: Node<'float'>, z: Node<'float'>) => Node<'float'>;
  // Cells per side the surface has detail at: ground mesh and normal step.
  resolution: number;
}

export interface Drift {
  field: DriftField;
  // GPU passes counting the flakes; null for the fake drift.
  heightmap: Heightmap | null;
  // Advances a CPU-driven drift; a no-op when the flakes drive it.
  step: (energy: number, deltaSeconds: number) => void;
  dispose: () => void;
}

const createRealDrift = (size: number, particleCount: number): Drift => {
  const heightmap = createHeightmap(size, particleCount);
  return {
    field: {
      heightAt: (x, z) => driftHeightAt(heightmap, x, z),
      resolution: size,
    },
    heightmap,
    step: () => {},
    dispose: heightmap.dispose,
  };
};

// TSL twin of rimFade for the mound: flat top, smooth slope to the glass.
const moundProfile = (x: Node<'float'>, z: Node<'float'>): Node<'float'> =>
  float(1).sub(
    smoothstep(
      FLOOR_RADIUS * (1 - FAKE_DRIFT_SLOPE),
      FLOOR_RADIUS,
      vec2(x, z).length(),
    ),
  );

// WebGL fallback: no atomics, so a mound grows on a timer and a shake
// lowers it, as stepFakeDrift decides.
const createFakeDrift = (): Drift => {
  const level = uniform(0);
  return {
    field: {
      heightAt: (x, z) => moundProfile(x, z).mul(level.mul(FAKE_DRIFT_HEIGHT)),
      resolution: FAKE_DRIFT_RESOLUTION,
    },
    heightmap: null,
    step: (energy, deltaSeconds) => {
      level.value = stepFakeDrift(level.value, energy, deltaSeconds);
    },
    dispose: () => {},
  };
};

// `size` = cells per side of the heightmap; null = the fake drift.
export const createDrift = (
  size: number | null,
  particleCount: number,
): Drift =>
  size === null ? createFakeDrift() : createRealDrift(size, particleCount);
