import { cellCenterOf } from './heightmapGrid';

// Pure drift maths, mirrored by the TSL passes in heightmapCompute.ts and
// groundMaterial.ts.

// Height one resting flake adds to its cell, so that `particleCount` flakes
// on a `size`×`size` grid over [-extent, extent]² hold `volume` in total.
// Fewer flakes (a lower quality) each carry more snow: same drift everywhere.
export const heightPerFlake = (
  volume: number,
  particleCount: number,
  size: number,
  extent: number,
): number => {
  const cellArea = ((2 * extent) / size) ** 2;
  return volume / (particleCount * cellArea);
};

// 1 inside the disc, falling smoothly to 0 at its rim over `fade` × radius.
export const rimFade = (
  distance: number,
  radius: number,
  fade: number,
): number => {
  const inner = radius * (1 - fade);
  const t = Math.min(1, Math.max(0, (radius - distance) / (radius - inner)));
  return t * t * (3 - 2 * t);
};

// rimFade at the centre of every heightmap cell, in cellIndexOf order.
// Static per grid, so the blur pass reads it instead of recomputing it.
export const rimFadeGrid = (
  size: number,
  extent: number,
  radius: number,
  fade: number,
): Float32Array =>
  Float32Array.from({ length: size * size }, (_, index) => {
    const { x, z } = cellCenterOf(index, size, extent);
    return rimFade(Math.hypot(x, z), radius, fade);
  });

export interface BlurTap {
  dx: number;
  dz: number;
  weight: number;
}

const NEIGHBOUR_OFFSETS = [-1, 0, 1] as const;

// The nine taps of a 3×3 kernel: centre, four edges, four corners.
export const blurKernel = (
  center: number,
  edge: number,
  corner: number,
): BlurTap[] =>
  NEIGHBOUR_OFFSETS.flatMap((dz) =>
    NEIGHBOUR_OFFSETS.map((dx) => {
      const offAxes = Math.abs(dx) + Math.abs(dz);
      const weight = [center, edge, corner][offAxes];
      return { dx, dz, weight };
    }),
  );

// Continuous cell coordinate along one axis: integers at cell centres,
// clamped so points past the outer centres repeat the edge cell.
const axisCoord = (value: number, size: number, extent: number): number =>
  Math.min(
    size - 1,
    Math.max(0, ((value + extent) / (2 * extent)) * size - 0.5),
  );

// Drift height under (x, z), blended between the four nearest cell centres
// so the surface has no steps. `heights` is in cellIndexOf order.
export const bilinearHeight = (
  heights: ArrayLike<number>,
  x: number,
  z: number,
  size: number,
  extent: number,
): number => {
  const u = axisCoord(x, size, extent);
  const v = axisCoord(z, size, extent);
  const [c0, r0] = [Math.floor(u), Math.floor(v)];
  const [c1, r1] = [Math.min(c0 + 1, size - 1), Math.min(r0 + 1, size - 1)];
  const at = (col: number, row: number) => heights[row * size + col] ?? 0;
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const near = lerp(at(c0, r0), at(c1, r0), u - c0);
  const far = lerp(at(c0, r1), at(c1, r1), u - c0);
  return lerp(near, far, v - r0);
};
