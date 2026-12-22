import type { Drawing, Point, Stroke } from './types';

export interface Preset {
  id: string;
  label: string;
  drawing: Drawing;
}

// Glyphs are drawn in a unit cell (y down, like the pad) and placed into
// cells laid out left to right across the pad.
type Glyph = readonly Stroke[];

const OVAL_SEGMENTS = 24;

const oval = (cx: number, cy: number, rx: number, ry: number): Stroke =>
  Array.from({ length: OVAL_SEGMENTS + 1 }, (_, i) => {
    const angle = (2 * Math.PI * i) / OVAL_SEGMENTS;
    return { x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle) };
  });

const TWO: Glyph = [
  [
    { x: 0, y: 0.25 },
    { x: 0.2, y: 0.06 },
    { x: 0.5, y: 0 },
    { x: 0.8, y: 0.06 },
    { x: 0.95, y: 0.25 },
    { x: 0.88, y: 0.45 },
    { x: 0, y: 1 },
    { x: 1, y: 1 },
  ],
];

const ZERO: Glyph = [oval(0.5, 0.5, 0.5, 0.5)];

const SEVEN: Glyph = [
  [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0.35, y: 1 },
  ],
];

interface Cell {
  left: number;
  top: number;
  width: number;
  height: number;
}

const placeGlyph = (glyph: Glyph, cell: Cell): Stroke[] =>
  glyph.map((stroke) =>
    stroke.map((p): Point => ({
      x: cell.left + p.x * cell.width,
      y: cell.top + p.y * cell.height,
    })),
  );

// Glyphs side by side, centred on the pad.
const writeGlyphs = (glyphs: readonly Glyph[]): Stroke[] => {
  const width = 0.2;
  const height = 0.3;
  const gap = 0.04;
  const total = glyphs.length * width + (glyphs.length - 1) * gap;
  const left = (1 - total) / 2;
  return glyphs.flatMap((glyph, i) =>
    placeGlyph(glyph, {
      left: left + i * (width + gap),
      top: (1 - height) / 2,
      width,
      height,
    }),
  );
};

export const YEAR_PRESET: Preset = {
  id: 'year',
  label: '2027',
  drawing: { strokes: writeGlyphs([TWO, ZERO, TWO, SEVEN]), palette: 0 },
};

export const PRESETS: readonly Preset[] = [YEAR_PRESET];
