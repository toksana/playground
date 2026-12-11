// Square grid over the floor disc: `size` cells per side covering
// [-extent, extent] on x and z. Row-major, row = z. The TSL settling pass
// (slice 4) must map points exactly the same way.

export interface GridCell {
  col: number;
  row: number;
}

const clampCell = (value: number, size: number): number =>
  Math.min(size - 1, Math.max(0, value));

const axisCell = (value: number, size: number, extent: number): number =>
  clampCell(Math.floor(((value + extent) / (2 * extent)) * size), size);

// Points outside the square land in the nearest edge cell.
export const cellOf = (
  x: number,
  z: number,
  size: number,
  extent: number,
): GridCell => ({
  col: axisCell(x, size, extent),
  row: axisCell(z, size, extent),
});

export const cellIndexOf = (
  x: number,
  z: number,
  size: number,
  extent: number,
): number => {
  const { col, row } = cellOf(x, z, size, extent);
  return row * size + col;
};

export const cellCenterOf = (
  index: number,
  size: number,
  extent: number,
): { x: number; z: number } => {
  const cellSize = (2 * extent) / size;
  const col = index % size;
  const row = Math.floor(index / size);
  return {
    x: -extent + (col + 0.5) * cellSize,
    z: -extent + (row + 0.5) * cellSize,
  };
};
