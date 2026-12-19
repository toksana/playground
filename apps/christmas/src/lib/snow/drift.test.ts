import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { QUALITY_LEVELS, QUALITY_PRESETS } from '@/lib/quality/presets';
import { BLUR_CENTER, BLUR_CORNER, BLUR_EDGE } from './config';
import {
  bilinearHeight,
  blurKernel,
  heightPerFlake,
  rimFade,
  rimFadeGrid,
} from './drift';
import { cellCenterOf, cellIndexOf } from './heightmapGrid';

const SAMPLES = 200;

const makeDisc = () => ({
  radius: faker.number.float({ min: 0.1, max: 5 }),
  fade: faker.number.float({ min: 0.01, max: 1 }),
});

describe('heightPerFlake', () => {
  it('gives every preset with a heightmap the same total drift volume', () => {
    const volume = faker.number.float({ min: 0.01, max: 1 });
    const extent = faker.number.float({ min: 0.1, max: 2 });
    const presets = QUALITY_LEVELS.map((level) => QUALITY_PRESETS[level]);

    const volumes = presets.flatMap(({ particleCount, heightmapSize }) => {
      if (heightmapSize === null) return [];
      const cellArea = ((2 * extent) / heightmapSize) ** 2;
      const height = heightPerFlake(
        volume,
        particleCount,
        heightmapSize,
        extent,
      );
      return [particleCount * height * cellArea];
    });

    expect(volumes.length).toBeGreaterThan(1);
    volumes.forEach((v) => expect(v).toBeCloseTo(volume, 10));
  });

  it('gives each flake less height when there are more flakes', () => {
    const volume = faker.number.float({ min: 0.01, max: 1 });
    const size = faker.number.int({ min: 8, max: 256 });
    const extent = faker.number.float({ min: 0.1, max: 2 });
    const count = faker.number.int({ min: 100, max: 50_000 });

    const few = heightPerFlake(volume, count, size, extent);
    const many = heightPerFlake(volume, count * 2, size, extent);

    expect(many).toBeCloseTo(few / 2, 10);
  });
});

describe('rimFade', () => {
  it('stays within [0, 1] for any distance', () => {
    const { radius, fade } = makeDisc();
    const distances = Array.from({ length: SAMPLES }, () =>
      faker.number.float({ min: 0, max: 3 * radius }),
    );

    const values = distances.map((d) => rimFade(d, radius, fade));

    expect(values.filter((v) => v < 0 || v > 1)).toEqual([]);
  });

  it('is 1 inside the fade band and 0 at and beyond the rim', () => {
    const { radius, fade } = makeDisc();

    const inside = rimFade(radius * (1 - fade) * 0.5, radius, fade);
    const atRim = rimFade(radius, radius, fade);
    const beyond = rimFade(radius * 1.5, radius, fade);

    expect(inside).toBe(1);
    expect(atRim).toBe(0);
    expect(beyond).toBe(0);
  });

  it('never grows as the point moves out towards the rim', () => {
    const { radius, fade } = makeDisc();
    const distances = Array.from(
      { length: SAMPLES },
      (_, i) => (i / SAMPLES) * radius,
    );

    const values = distances.map((d) => rimFade(d, radius, fade));

    const rises = values.filter((v, i) => i > 0 && v > values[i - 1]);
    expect(rises).toEqual([]);
  });
});

describe('rimFadeGrid', () => {
  const makeGrid = () => {
    const extent = faker.number.float({ min: 0.1, max: 2 });
    return {
      size: faker.number.int({ min: 4, max: 128 }),
      extent,
      radius: extent,
      fade: faker.number.float({ min: 0.05, max: 0.5 }),
    };
  };

  it('has one value in [0, 1] per cell', () => {
    const { size, extent, radius, fade } = makeGrid();

    const grid = rimFadeGrid(size, extent, radius, fade);

    expect(grid.length).toBe(size * size);
    expect(Array.from(grid).filter((v) => v < 0 || v > 1)).toEqual([]);
  });

  it('is full at the centre and empty in the square corners', () => {
    const { size, extent, radius, fade } = makeGrid();

    const grid = rimFadeGrid(size, extent, radius, fade);
    const centre = grid[cellIndexOf(0, 0, size, extent)];
    const corner = grid[cellIndexOf(-extent, -extent, size, extent)];

    expect(centre).toBe(1);
    expect(corner).toBe(0);
  });

  it('is 1 for every cell inside the fade band and 0 outside the disc', () => {
    const { size, extent, radius, fade } = makeGrid();
    const distances = Array.from({ length: size * size }, (_, index) => {
      const { x, z } = cellCenterOf(index, size, extent);
      return Math.hypot(x, z);
    });

    const grid = rimFadeGrid(size, extent, radius, fade);

    const wrongInside = distances.filter(
      (d, i) => d < radius * (1 - fade) && grid[i] !== 1,
    );
    const wrongOutside = distances.filter(
      (d, i) => d >= radius && grid[i] !== 0,
    );
    expect(wrongInside).toEqual([]);
    expect(wrongOutside).toEqual([]);
  });
});

describe('blurKernel', () => {
  it('has one tap per neighbour of the 3×3 block', () => {
    const [center, edge, corner] = Array.from({ length: 3 }, () =>
      faker.number.float({ min: 0, max: 1 }),
    );

    const offsets = blurKernel(center, edge, corner).map(
      ({ dx, dz }) => `${dx},${dz}`,
    );

    expect(new Set(offsets).size).toBe(9);
    expect(offsets).toContain('0,0');
    expect(offsets).toContain('-1,1');
  });

  it('weights centre, edges and corners by their distance', () => {
    const [center, edge, corner] = Array.from({ length: 3 }, () =>
      faker.number.float({ min: 0, max: 1 }),
    );

    const taps = blurKernel(center, edge, corner);
    const weightOf = (offAxes: number) =>
      taps
        .filter(({ dx, dz }) => Math.abs(dx) + Math.abs(dz) === offAxes)
        .map(({ weight }) => weight);

    expect(weightOf(0)).toEqual([center]);
    expect(weightOf(1)).toEqual([edge, edge, edge, edge]);
    expect(weightOf(2)).toEqual([corner, corner, corner, corner]);
  });

  it('keeps the drift volume with the configured weights', () => {
    const taps = blurKernel(BLUR_CENTER, BLUR_EDGE, BLUR_CORNER);

    const total = taps.reduce((sum, { weight }) => sum + weight, 0);

    expect(total).toBeCloseTo(1, 10);
  });
});

describe('bilinearHeight', () => {
  const makeHeights = () => {
    const size = faker.number.int({ min: 2, max: 32 });
    const extent = faker.number.float({ min: 0.1, max: 2 });
    const heights = Float32Array.from({ length: size * size }, () =>
      faker.number.float({ min: 0, max: 1 }),
    );
    return { size, extent, heights };
  };

  const randomPoint = (extent: number) => ({
    x: faker.number.float({ min: -1.5 * extent, max: 1.5 * extent }),
    z: faker.number.float({ min: -1.5 * extent, max: 1.5 * extent }),
  });

  it('returns the cell value at every cell centre', () => {
    const { size, extent, heights } = makeHeights();

    const misses = Array.from(heights).filter((h, index) => {
      const { x, z } = cellCenterOf(index, size, extent);
      return Math.abs(bilinearHeight(heights, x, z, size, extent) - h) > 1e-6;
    });

    expect(misses).toEqual([]);
  });

  it('stays within the grid range for any point, inside or out', () => {
    const { size, extent, heights } = makeHeights();
    const [lo, hi] = [Math.min(...heights), Math.max(...heights)];
    const points = Array.from({ length: SAMPLES }, () => randomPoint(extent));

    const values = points.map(({ x, z }) =>
      bilinearHeight(heights, x, z, size, extent),
    );

    expect(values.filter((v) => v < lo - 1e-6 || v > hi + 1e-6)).toEqual([]);
  });

  it('has no steps along a fine walk across the whole grid', () => {
    const { size, extent, heights } = makeHeights();
    const STEPS_PER_CELL = 100;
    const stepCount = size * STEPS_PER_CELL;
    const direction = faker.helpers.arrayElement([1, -1]);

    const walk = Array.from({ length: stepCount + 1 }, (_, i) => {
      const t = -extent + (2 * extent * i) / stepCount;
      return bilinearHeight(heights, t, direction * t, size, extent);
    });

    // Heights lie in [0, 1], so one step moves at most ~2 / STEPS_PER_CELL.
    const jumps = walk.filter(
      (h, i) => i > 0 && Math.abs(h - walk[i - 1]) > 0.05,
    );
    expect(jumps).toEqual([]);
  });
});
