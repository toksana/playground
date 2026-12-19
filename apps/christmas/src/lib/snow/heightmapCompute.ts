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
  mix,
  min,
  uint,
} from 'three/tsl';
import type { ComputeNode, Node, StorageBufferNode } from 'three/webgpu';
import {
  BLUR_CENTER,
  BLUR_CORNER,
  BLUR_EDGE,
  BLUR_PASSES,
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
  clear: ComputeNode;
  // BLUR_PASSES passes in order: counts → … → heights.
  smooth: ComputeNode[];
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
const cellIndexNode = (
  x: Node<'float'>,
  z: Node<'float'>,
  size: number,
): Node<'uint'> => indexOf(axisCell(x, size), axisCell(z, size), size);

// TSL twin of drift.ts axisCoord: integers at cell centres, edge clamped.
const axisCoord = (value: Node<'float'>, size: number): Node<'float'> =>
  clamp(
    value
      .add(HEIGHTMAP_EXTENT)
      .div(2 * HEIGHTMAP_EXTENT)
      .mul(size)
      .sub(0.5),
    0,
    size - 1,
  );

// TSL twin of bilinearHeight: drift height under (x, z) above FLOOR_Y.
export const driftHeightAt = (
  { heights, size }: Pick<Heightmap, 'heights' | 'size'>,
  x: Node<'float'>,
  z: Node<'float'>,
): Node<'float'> => {
  const u = axisCoord(x, size);
  const v = axisCoord(z, size);
  const [c0, r0] = [floor(u), floor(v)];
  const [c1, r1] = [min(c0.add(1), size - 1), min(r0.add(1), size - 1)];
  const at = (col: Node<'float'>, row: Node<'float'>) =>
    heights.element(indexOf(col, row, size));
  const near = mix(at(c0, r0), at(c1, r0), u.sub(c0));
  const far = mix(at(c0, r1), at(c1, r1), u.sub(c0));
  return mix(near, far, v.sub(r0));
};

// Top of the drift under (x, z), in world y.
export const driftSurfaceAt = (
  heightmap: Heightmap,
  x: Node<'float'>,
  z: Node<'float'>,
): Node<'float'> => driftHeightAt(heightmap, x, z).add(FLOOR_Y);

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

type ReadCell = (index: Node<'uint'>) => Node<'float'>;
type FinishCell = (sum: Node<'float'>) => Node<'float'>;

// Weighted 3×3 sum of `read` around each cell, written to `target`.
const createBlurPass = (
  read: ReadCell,
  target: StorageBufferNode<'float'>,
  finish: FinishCell,
  size: number,
): ComputeNode =>
  Fn(() => {
    const col = float(instanceIndex.mod(size)).toConst();
    const row = float(instanceIndex.div(size)).toConst();
    const sum = BLUR_TAPS.reduce<Node<'float'>>(
      (acc, tap) =>
        acc.add(read(neighbourIndex(col, row, tap, size)).mul(tap.weight)),
      float(0),
    );
    target.element(instanceIndex).assign(finish(sum));
  })().compute(size * size);

const readBuffer =
  (buffer: StorageBufferNode<'float'>): ReadCell =>
  (index) =>
    buffer.element(index);

const keepSum: FinishCell = (sum) => sum;

// One flake count is noisy at ~1.5 flakes per cell, so the counts go through
// several blurs, ping-ponging between two scratch buffers. The first pass
// turns counts into heights; the last caps them and fades them at the rim.
const createSmoothPasses = (
  counts: StorageBufferNode<'uint'>,
  heights: StorageBufferNode<'float'>,
  size: number,
  perFlake: number,
): ComputeNode[] => {
  const cells = size * size;
  const scratch = [
    instancedArray(cells, 'float'),
    instancedArray(cells, 'float'),
  ];
  const rim = instancedArray(
    rimFadeGrid(size, HEIGHTMAP_EXTENT, FLOOR_RADIUS, DRIFT_RIM_FADE),
    'float',
  ).toReadOnly();
  const readCounts: ReadCell = (index) =>
    float(atomicLoad(counts.element(index)).toVar()).mul(perFlake);
  const finishHeights: FinishCell = (sum) =>
    min(sum, MAX_DRIFT_HEIGHT).mul(rim.element(instanceIndex));
  const last = BLUR_PASSES - 1;
  const targets = Array.from({ length: BLUR_PASSES }, (_, i) =>
    i === last ? heights : scratch[i % 2],
  );
  return targets.map((target, i) =>
    createBlurPass(
      i === 0 ? readCounts : readBuffer(targets[i - 1]),
      target,
      i === last ? finishHeights : keepSum,
      size,
    ),
  );
};

export const createHeightmap = (
  size: number,
  particleCount: number,
): Heightmap => {
  const counts = instancedArray(size * size, 'uint').toAtomic();
  const heights = instancedArray(size * size, 'float');
  const perFlake = heightPerFlake(
    DRIFT_VOLUME,
    particleCount,
    size,
    HEIGHTMAP_EXTENT,
  );
  const clear = createClearPass(counts, size);
  const smooth = createSmoothPasses(counts, heights, size, perFlake);
  return {
    size,
    counts,
    heights,
    clear,
    smooth,
    dispose: () => {
      clear.dispose();
      smooth.forEach((pass) => pass.dispose());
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
