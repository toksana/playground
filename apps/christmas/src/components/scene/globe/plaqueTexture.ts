import { CanvasTexture, SRGBColorSpace } from 'three/webgpu';
import { PLAQUE_HEIGHT, PLAQUE_WIDTH } from '@/lib/globe/config';
import { fitFontSize } from '@/lib/globe/plaqueText';

// Pixels across the plaque; the height follows its shape.
const CANVAS_WIDTH = 1024;
const CANVAS_HEIGHT = Math.round((CANVAS_WIDTH * PLAQUE_HEIGHT) / PLAQUE_WIDTH);

const GOLD_LIGHT = '#f3d27a';
const GOLD_MID = '#c99a3a';
const GOLD_DARK = '#8a6420';
// Engraved letters: a dark cut, its lower lip catching light.
const CUT_COLOR = '#4a3210';
const LIP_COLOR = 'rgba(255, 240, 200, 0.55)';
const LIP_OFFSET = 2;

const FONT_FAMILY = 'Georgia, "Times New Roman", serif';
// Text is measured at this size, then scaled to fit.
const MEASURE_SIZE = 100;
// Share of the plaque the text may cover.
const TEXT_WIDTH_SHARE = 0.88;
const TEXT_HEIGHT_SHARE = 0.65;
// A thin line inset from the edge, as on a real nameplate.
const BORDER_INSET = 12;
const BORDER_WIDTH = 3;

const fontAt = (size: number): string => `italic ${size}px ${FONT_FAMILY}`;

const drawGoldPlate = (ctx: CanvasRenderingContext2D): void => {
  const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  gradient.addColorStop(0, GOLD_LIGHT);
  gradient.addColorStop(0.55, GOLD_MID);
  gradient.addColorStop(1, GOLD_DARK);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
};

const drawBorder = (ctx: CanvasRenderingContext2D): void => {
  ctx.strokeStyle = CUT_COLOR;
  ctx.lineWidth = BORDER_WIDTH;
  ctx.strokeRect(
    BORDER_INSET,
    BORDER_INSET,
    CANVAS_WIDTH - 2 * BORDER_INSET,
    CANVAS_HEIGHT - 2 * BORDER_INSET,
  );
};

const textSize = (ctx: CanvasRenderingContext2D, text: string): number => {
  ctx.font = fontAt(MEASURE_SIZE);
  const widthAtOnePx = ctx.measureText(text).width / MEASURE_SIZE;
  return fitFontSize(
    widthAtOnePx,
    CANVAS_WIDTH * TEXT_WIDTH_SHARE,
    CANVAS_HEIGHT * TEXT_HEIGHT_SHARE,
  );
};

const drawEngraving = (ctx: CanvasRenderingContext2D, text: string): void => {
  const [x, y] = [CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2];
  ctx.font = fontAt(textSize(ctx, text));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = LIP_COLOR;
  ctx.fillText(text, x, y + LIP_OFFSET);
  ctx.fillStyle = CUT_COLOR;
  ctx.fillText(text, x, y);
};

// A gold nameplate with `text` engraved in the middle.
export const createPlaqueTexture = (text: string): CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (ctx === null) throw new Error('2D canvas is unavailable');
  drawGoldPlate(ctx);
  drawBorder(ctx);
  drawEngraving(ctx, text);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
};
