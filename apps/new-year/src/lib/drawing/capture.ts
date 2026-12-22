import type { Point, Stroke } from './types';

// Pad units: closer pointer moves add nothing visible, only points.
export const MIN_POINT_DISTANCE = 0.004;

const clamp01 = (value: number): number => Math.min(Math.max(value, 0), 1);

// Pointer position over the pad's box, in pad units; a pointer captured
// outside the pad is pinned to its edge.
export const toPadPoint = (
  clientX: number,
  clientY: number,
  box: { left: number; top: number; width: number; height: number },
): Point => ({
  x: box.width > 0 ? clamp01((clientX - box.left) / box.width) : 0,
  y: box.height > 0 ? clamp01((clientY - box.top) / box.height) : 0,
});

// The stroke with `point` added, or the same stroke when it is too close to
// the last point to matter.
export const appendPoint = (
  stroke: Stroke,
  point: Point,
  minDistance: number = MIN_POINT_DISTANCE,
): Stroke => {
  const last = stroke.at(-1);
  if (
    last !== undefined &&
    Math.hypot(point.x - last.x, point.y - last.y) < minDistance
  ) {
    return stroke;
  }
  return [...stroke, point];
};
