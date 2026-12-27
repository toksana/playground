import { TARGET_STRIDE } from '@/lib/drawing/sampleStrokes';

// Targets live in an RGBA texture, one texel each, row by row. The width is
// well under the 2048 that every WebGL 2 device supports.
export const TARGET_TEXTURE_WIDTH = 512;

// RGBA: xyz, w unused.
export const TEXEL_STRIDE = 4;

export const targetTextureHeight = (count: number): number =>
  Math.max(Math.ceil(count / TARGET_TEXTURE_WIDTH), 1);

// Writes `count` xyz targets into the texels. A plain loop: this runs over
// hundreds of thousands of targets on every launch.
export const packTargets = (
  targets: Float32Array,
  count: number,
  texels: Float32Array,
): void => {
  for (let i = 0; i < count; i += 1) {
    texels[i * TEXEL_STRIDE] = targets[i * TARGET_STRIDE];
    texels[i * TEXEL_STRIDE + 1] = targets[i * TARGET_STRIDE + 1];
    texels[i * TEXEL_STRIDE + 2] = targets[i * TARGET_STRIDE + 2];
  }
};
