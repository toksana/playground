import type { Stroke } from '@/lib/drawing/types';

// Line width as a share of the pad side, so the look survives resizes.
const LINE_WIDTH = 0.014;
const INK = 'rgba(255, 255, 255, 0.92)';

export const setupInk = (ctx: CanvasRenderingContext2D, size: number): void => {
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineWidth = LINE_WIDTH * size;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
};

// A tap is a dot: a path of one point draws nothing.
const drawDot = (
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  size: number,
) => {
  ctx.beginPath();
  ctx.arc(
    stroke[0].x * size,
    stroke[0].y * size,
    ctx.lineWidth / 2,
    0,
    2 * Math.PI,
  );
  ctx.fill();
};

export const drawStroke = (
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  size: number,
): void => {
  if (stroke.length === 0) return;
  if (stroke.length === 1) {
    drawDot(ctx, stroke, size);
    return;
  }
  ctx.beginPath();
  ctx.moveTo(stroke[0].x * size, stroke[0].y * size);
  stroke.slice(1).forEach((p) => ctx.lineTo(p.x * size, p.y * size));
  ctx.stroke();
};

export const drawAll = (
  ctx: CanvasRenderingContext2D,
  strokes: readonly Stroke[],
  size: number,
): void => {
  ctx.clearRect(0, 0, size, size);
  setupInk(ctx, size);
  strokes.forEach((stroke) => drawStroke(ctx, stroke, size));
};
