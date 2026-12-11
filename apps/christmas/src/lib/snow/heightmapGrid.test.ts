import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { cellCenterOf, cellIndexOf, cellOf } from './heightmapGrid';

const SAMPLES = 500;

const makeGrid = () => ({
  size: faker.number.int({ min: 1, max: 256 }),
  extent: faker.number.float({ min: 0.1, max: 5 }),
});

const randomCoordinate = (extent: number): number =>
  faker.number.float({ min: -3 * extent, max: 3 * extent });

describe('cellIndexOf', () => {
  it('keeps every point, inside or outside the square, within the grid', () => {
    const { size, extent } = makeGrid();
    const points = Array.from({ length: SAMPLES }, () => ({
      x: randomCoordinate(extent),
      z: randomCoordinate(extent),
    }));

    const indices = points.map(({ x, z }) => cellIndexOf(x, z, size, extent));

    const outside = indices.filter(
      (i) => !Number.isInteger(i) || i < 0 || i >= size * size,
    );
    expect(outside).toEqual([]);
  });

  it('maps every cell centre back to its own index', () => {
    const { size, extent } = makeGrid();
    const indices = Array.from({ length: size * size }, (_, i) => i);

    const roundTrips = indices.map((i) => {
      const { x, z } = cellCenterOf(i, size, extent);
      return cellIndexOf(x, z, size, extent);
    });

    expect(roundTrips).toEqual(indices);
  });
});

describe('cellOf', () => {
  it('puts the square corners into the corner cells', () => {
    const { size, extent } = makeGrid();

    const corners = [
      cellOf(-extent, -extent, size, extent),
      cellOf(extent, extent, size, extent),
    ];

    expect(corners).toEqual([
      { col: 0, row: 0 },
      { col: size - 1, row: size - 1 },
    ]);
  });

  it('uses x for columns and z for rows', () => {
    const size = faker.number.int({ min: 4, max: 64 });
    const extent = faker.number.float({ min: 0.5, max: 2 });

    const cell = cellOf(-extent, extent, size, extent);

    expect(cell).toEqual({ col: 0, row: size - 1 });
  });
});
