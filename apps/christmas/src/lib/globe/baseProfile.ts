import {
  BASE_BEVEL,
  BASE_BOTTOM_Y,
  BASE_COVE_SEGMENTS,
  BASE_FOOT_HEIGHT,
  BASE_FOOT_RADIUS,
  BASE_INNER_RADIUS,
  BASE_RIM_BAND,
  BASE_RIM_RADIUS,
  BASE_TOP_Y,
} from './config';

// A point of the lathe profile: distance from the axis and height.
export interface ProfilePoint {
  r: number;
  y: number;
}

// A concave quarter ellipse from `from` (low, wide) to `to` (high, narrow),
// centred at (from.r, to.y): steep at the bottom, flat under the rim.
// Both ends included.
export const coveCurve = (
  from: ProfilePoint,
  to: ProfilePoint,
  segments: number,
): ProfilePoint[] =>
  Array.from({ length: segments + 1 }, (_, i) => {
    const angle = (i / segments) * (Math.PI / 2);
    return {
      r: from.r - (from.r - to.r) * Math.sin(angle),
      y: to.y - (to.y - from.y) * Math.cos(angle),
    };
  });

// Radius of that same cove at height `y`, clamped to its ends.
export const coveRadiusAt = (
  from: ProfilePoint,
  to: ProfilePoint,
  y: number,
): number => {
  const cos = Math.min(1, Math.max(0, (to.y - y) / (to.y - from.y)));
  return from.r - (from.r - to.r) * Math.sqrt(1 - cos ** 2);
};

export const COVE_START: ProfilePoint = {
  r: BASE_FOOT_RADIUS - BASE_BEVEL,
  y: BASE_BOTTOM_Y + BASE_FOOT_HEIGHT + BASE_BEVEL,
};
export const COVE_END: ProfilePoint = {
  r: BASE_RIM_RADIUS,
  y: BASE_TOP_Y - BASE_RIM_BAND,
};

// Bottom to top, as LatheGeometry wants for outward normals. A point
// repeated at a corner gives that corner a hard edge.
export const BASE_PROFILE: readonly ProfilePoint[] = [
  { r: 0, y: BASE_BOTTOM_Y },
  { r: BASE_FOOT_RADIUS, y: BASE_BOTTOM_Y },
  { r: BASE_FOOT_RADIUS, y: BASE_BOTTOM_Y },
  { r: BASE_FOOT_RADIUS, y: BASE_BOTTOM_Y + BASE_FOOT_HEIGHT },
  { r: BASE_FOOT_RADIUS, y: BASE_BOTTOM_Y + BASE_FOOT_HEIGHT },
  ...coveCurve(COVE_START, COVE_END, BASE_COVE_SEGMENTS),
  COVE_END,
  { r: BASE_RIM_RADIUS, y: BASE_TOP_Y },
  { r: BASE_RIM_RADIUS, y: BASE_TOP_Y },
  { r: BASE_INNER_RADIUS, y: BASE_TOP_Y },
];
