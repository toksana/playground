// Pad space: x to the right and y down, both in [0, 1] over the square pad.
// Sky space: world units, y up. normalize() is the only place they meet.
export interface Point {
  x: number;
  y: number;
}

// The points of one pointer press, in input order. One point = a tap.
export type Stroke = readonly Point[];

export interface Drawing {
  strokes: readonly Stroke[];
  // Index into the palettes; stage 1 has a single colour.
  palette: number;
}

// The part of the sky a drawing is fitted into, in world units.
export interface SkyFrame {
  center: Point;
  halfWidth: number;
  halfHeight: number;
  // World units per pad unit at most: a tiny doodle is not blown up to the
  // whole frame.
  maxScale: number;
}
