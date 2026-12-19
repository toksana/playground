import {
  atomicAdd,
  atomicLoad,
  atomicStore,
  clamp,
  float,
  floor,
  Fn,
  If,
  instancedArray,
  instanceIndex,
  min,
  uint,
} from 'three/tsl';
import type { ComputeNode, Node, StorageBufferNode } from 'three/webgpu';
import {
  BLUR_CENTER,
  BLUR_CORNER,
  BLUR_EDGE,
  DRIFT_RIM_FADE,
  DRIFT_VOLUME,
  FLAKE_RESTING,
  FLOOR_RADIUS,
  FLOOR_Y,
  HEIGHTMAP_EXTENT,
  MAX_DRIFT_HEIGHT,
} from './config';
import { blurKernel, heightPerFlake, rimFadeGrid } from './drift';

const BLUR_TAPS = blurKernel(BLUR_CENTER, BLUR_EDGE, BLUR_CORNER);

export interface Heightmap {
  size: number;
  // Resting flakes per cell, recounted every frame. Compute passes only:
  // atomics can't be read in the vertex stage.
  counts: StorageBufferNode<'uint'>;
  // Smoothed drift height above FLOOR_Y per cell, read by flakes and ground.
  heights: StorageBufferNode<'float'>;
  // Static rimFade per cell, so the drift sinks to the floor at the glass.
  rim: StorageBufferNode<'float'>;
  // Height one resting flake adds to its cell.
  perFlake: number;
  clear: ComputeNode;
  blur: ComputeNode;
  dispose: () => void;
}

// TSL twin of heightmapGrid's axisCell: same scale, floor and clamp. Cell
// numbers stay in float (exact below 2^24); only the final index is a uint.
const axisCell = (value: Node<'float'>, size: number): Node<'float'> =>
  clamp(
    floor(
      value
        .add(HEIGHTMAP_EXTENT)
        .div(2 * HEIGHTMAP_EXTENT)
        .mul(size),
    ),
    0,
    size - 1,
  );

const indexOf = (
  col: Node<'float'>,
  row: Node<'float'>,
  size: number,
): Node<'uint'> => uint(row.mul(size).add(col));

// TSL twin of cellIndexOf: row-major, row = z.
export const cellIndexNode = (
  x: Node<'float'>,
  z: Node<'float'>,
  size: number,
): Node<'uint'> => indexOf(axisCell(x, size), axisCell(z, size), size);

// Top of the drift under (x, z), in world y.
export const driftSurfaceAt = (
  { heights, size }: Heightmap,
  x: Node<'float'>,
  z: Node<'float'>,
): Node<'float'> => heights.element(cellIndexNode(x, z, size)).add(FLOOR_Y);

const createClearPass = (
  counts: StorageBufferNode<'uint'>,
  size: number,
): ComputeNode =>
  Fn(() => {
    atomicStore(counts.element(instanceIndex), uint(0));
  })().compute(size * size);

// Neighbour index with the grid edge repeated, as cellOf clamps points.
const neighbourIndex = (
  col: Node<'float'>,
  row: Node<'float'>,
  { dx, dz }: { dx: number; dz: number },
  size: number,
): Node<'uint'> =>
  indexOf(
    clamp(col.add(dx), 0, size - 1),
    clamp(row.add(dz), 0, size - 1),
    size,
  );

// Weighted 3×3 sum of flake counts → height, capped and faded at the rim.
const createBlurPass = (
  { counts, heights, rim }: Pick<Heightmap, 'counts' | 'heights' | 'rim'>,
  size: number,
  perFlake: number,
): ComputeNode =>
  Fn(() => {
    const col = float(instanceIndex.mod(size)).toConst();
    const row = float(instanceIndex.div(size)).toConst();
    const flakes = BLUR_TAPS.reduce<Node<'float'>>((sum, tap) => {
      const index = neighbourIndex(col, row, tap, size);
      const count = atomicLoad(counts.element(index)).toVar();
      return sum.add(float(count).mul(tap.weight));
    }, float(0));
    const height = min(flakes.mul(perFlake), MAX_DRIFT_HEIGHT);
    heights
      .element(instanceIndex)
      .assign(height.mul(rim.element(instanceIndex)));
  })().compute(size * size);

export const createHeightmap = (
  size: number,
  particleCount: number,
): Heightmap => {
  const counts = instancedArray(size * size, 'uint').toAtomic();
  const heights = instancedArray(size * size, 'float');
  const rim = instancedArray(
    rimFadeGrid(size, HEIGHTMAP_EXTENT, FLOOR_RADIUS, DRIFT_RIM_FADE),
    'float',
  ).toReadOnly();
  const perFlake = heightPerFlake(
    DRIFT_VOLUME,
    particleCount,
    size,
    HEIGHTMAP_EXTENT,
  );
  const clear = createClearPass(counts, size);
  const blur = createBlurPass({ counts, heights, rim }, size, perFlake);
  return {
    size,
    counts,
    heights,
    rim,
    perFlake,
    clear,
    blur,
    dispose: () => {
      clear.dispose();
      blur.dispose();
    },
  };
};

// One pass over the flakes: every resting flake counts towards its cell.
export const createAccumulatePass = (
  { counts, size }: Heightmap,
  positions: StorageBufferNode<'vec3'>,
  states: StorageBufferNode<'float'>,
  count: number,
): ComputeNode =>
  Fn(() => {
    If(states.element(instanceIndex).equal(FLAKE_RESTING), () => {
      const position = positions.element(instanceIndex);
      const cell = cellIndexNode(position.x, position.z, size);
      atomicAdd(counts.element(cell), uint(1));
    });
  })().compute(count);
