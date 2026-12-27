import { boundsOf } from './normalize';
import type { Stroke } from './types';

// Room around the drawing as a share of its longer side, so that the line
// width is not cut off at the edges.
export const VIEW_BOX_PADDING = 0.08;

// Enough for an icon, and keeps the markup short.
const PATH_DECIMALS = 3;

const strokeToPath = (stroke: Stroke): string =>
  stroke
    .map((p, i) => {
      const command = i === 0 ? 'M' : 'L';
      return `${command}${p.x.toFixed(PATH_DECIMALS)} ${p.y.toFixed(PATH_DECIMALS)}`;
    })
    .join('');

// The `d` attribute of an SVG path that draws every stroke.
export const strokesToPath = (strokes: readonly Stroke[]): string =>
  strokes.map(strokeToPath).join('');

// The `viewBox` attribute that crops an SVG to the drawing.
export const strokesToViewBox = (strokes: readonly Stroke[]): string => {
  if (strokes.flat().length === 0) return '0 0 1 1';
  const { minX, minY, maxX, maxY } = boundsOf(strokes);
  const width = maxX - minX;
  const height = maxY - minY;
  const padding = Math.max(width, height) * VIEW_BOX_PADDING;
  return [
    minX - padding,
    minY - padding,
    width + 2 * padding,
    height + 2 * padding,
  ].join(' ');
};
