import type { Point, SkyFrame, Stroke } from './types';

export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export const boundsOf = (strokes: readonly Stroke[]): Bounds =>
  strokes.flat().reduce<Bounds>(
    (b, p) => ({
      minX: Math.min(b.minX, p.x),
      minY: Math.min(b.minY, p.y),
      maxX: Math.max(b.maxX, p.x),
      maxY: Math.max(b.maxY, p.y),
    }),
    { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity },
  );

// Largest scale that keeps `span` inside `room`; a zero span fits any scale.
const fitScale = (room: number, span: number): number =>
  span > 0 ? room / span : Infinity;

const scaleToFit = (bounds: Bounds, frame: SkyFrame): number =>
  Math.min(
    fitScale(2 * frame.halfWidth, bounds.maxX - bounds.minX),
    fitScale(2 * frame.halfHeight, bounds.maxY - bounds.minY),
    frame.maxScale,
  );

// Pad strokes -> sky strokes: centred on the frame by their bounding box,
// scaled uniformly to fit it, and flipped so that pad-down is sky-down.
export const normalize = (
  strokes: readonly Stroke[],
  frame: SkyFrame,
): Stroke[] => {
  if (strokes.flat().length === 0) return [];
  const bounds = boundsOf(strokes);
  const scale = scaleToFit(bounds, frame);
  const midX = (bounds.minX + bounds.maxX) / 2;
  const midY = (bounds.minY + bounds.maxY) / 2;
  const toSky = (p: Point): Point => ({
    x: frame.center.x + (p.x - midX) * scale,
    y: frame.center.y - (p.y - midY) * scale,
  });
  return strokes.map((stroke) => stroke.map(toSky));
};
