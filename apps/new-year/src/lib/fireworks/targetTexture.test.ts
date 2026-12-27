import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { TARGET_STRIDE } from '@/lib/drawing/sampleStrokes';
import { QUALITY_PRESETS } from '@/lib/quality/presets';
import {
  packTargets,
  TARGET_TEXTURE_WIDTH,
  targetTextureHeight,
  TEXEL_STRIDE,
} from './targetTexture';

// The smallest texture limit WebGL 2 guarantees.
const MAX_TEXTURE_SIZE = 2048;

const makeTargets = (count: number): Float32Array =>
  Float32Array.from({ length: count * TARGET_STRIDE }, () =>
    faker.number.float({ min: -10, max: 10 }),
  );

describe('targetTextureHeight', () => {
  const counts = [
    1,
    TARGET_TEXTURE_WIDTH - 1,
    TARGET_TEXTURE_WIDTH,
    TARGET_TEXTURE_WIDTH + 1,
    ...Object.values(QUALITY_PRESETS).map((preset) => preset.particleCount),
  ];

  it.each(counts)('fits %i targets without a spare row', (count) => {
    const height = targetTextureHeight(count);

    expect(height * TARGET_TEXTURE_WIDTH).toBeGreaterThanOrEqual(count);
    expect((height - 1) * TARGET_TEXTURE_WIDTH).toBeLessThan(count);
    expect(height).toBeLessThanOrEqual(MAX_TEXTURE_SIZE);
  });

  it('keeps one row for no targets', () => {
    const height = targetTextureHeight(0);

    expect(height).toBe(1);
  });
});

describe('packTargets', () => {
  it('puts every target into its own texel', () => {
    const count = faker.number.int({ min: 1, max: 2000 });
    const targets = makeTargets(count);
    const texels = new Float32Array(count * TEXEL_STRIDE);

    packTargets(targets, count, texels);

    const unpacked = Array.from({ length: count }, (_, i) =>
      Array.from(texels.subarray(i * TEXEL_STRIDE, i * TEXEL_STRIDE + 3)),
    ).flat();
    expect(unpacked).toEqual(Array.from(targets));
  });

  it('overwrites the targets of the previous launch', () => {
    const count = faker.number.int({ min: 1, max: 500 });
    const [first, second] = [makeTargets(count), makeTargets(count)];
    const reused = new Float32Array(count * TEXEL_STRIDE);
    const fresh = new Float32Array(count * TEXEL_STRIDE);

    packTargets(first, count, reused);
    packTargets(second, count, reused);
    packTargets(second, count, fresh);

    expect(reused).toEqual(fresh);
  });

  it('leaves the texels past the last target alone', () => {
    const count = faker.number.int({ min: 1, max: 500 });
    const texels = new Float32Array((count + 1) * TEXEL_STRIDE);

    packTargets(makeTargets(count + 1), count, texels);

    expect(Array.from(texels.subarray(count * TEXEL_STRIDE))).toEqual([
      0, 0, 0, 0,
    ]);
  });
});
