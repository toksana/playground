import type { SkyFrame } from '@/lib/drawing/types';
import {
  MAX_DRAWING_SCALE,
  SKY_CENTER_SHIFT,
  SKY_SAFE_HEIGHT,
  SKY_SAFE_WIDTH,
} from './config';

// The part of the visible sky (in world units at the burst distance) the
// drawing is fitted into.
export const skyFrameFor = (
  viewWidth: number,
  viewHeight: number,
): SkyFrame => ({
  center: { x: 0, y: viewHeight * SKY_CENTER_SHIFT },
  halfWidth: (viewWidth * SKY_SAFE_WIDTH) / 2,
  halfHeight: (viewHeight * SKY_SAFE_HEIGHT) / 2,
  maxScale: MAX_DRAWING_SCALE,
});
