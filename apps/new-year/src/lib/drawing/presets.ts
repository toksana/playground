import { boundsOf } from './normalize';
import type { Point, Stroke } from './types';

export interface Preset {
  id: string;
  label: string;
  strokes: readonly Stroke[];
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
  strokes: writeGlyphs([TWO, ZERO, TWO, SEVEN]),
};

// Share of the pad height a single figure takes.
const FIGURE_HEIGHT = 0.6;

// Scales an outline of any size to the figure height and centres it.
const placeFigure = (outline: Stroke): Stroke => {
  const { minX, minY, maxX, maxY } = boundsOf([outline]);
  const scale = FIGURE_HEIGHT / (maxY - minY);
  return outline.map((p) => ({
    x: 0.5 + (p.x - (minX + maxX) / 2) * scale,
    y: 0.5 + (p.y - (minY + maxY) / 2) * scale,
  }));
};

const HEART_SEGMENTS = 64;

// The classic parametric heart, flipped to y down; starts at the notch.
const heartPoint = (t: number): Point => ({
  x: 16 * Math.sin(t) ** 3,
  y: -(
    13 * Math.cos(t) -
    5 * Math.cos(2 * t) -
    2 * Math.cos(3 * t) -
    Math.cos(4 * t)
  ),
});

const heartOutline = (): Stroke =>
  Array.from({ length: HEART_SEGMENTS + 1 }, (_, i) =>
    heartPoint((2 * Math.PI * i) / HEART_SEGMENTS),
  );

export const HEART_PRESET: Preset = {
  id: 'heart',
  label: 'Heart',
  strokes: [placeFigure(heartOutline())],
};

// The right side of the tree from the top down: three tiers and the trunk.
// x is the distance from the axis, the height is 1.
const TREE_SIDE: Stroke = [
  { x: 0, y: 0 },
  { x: 0.24, y: 0.28 },
  { x: 0.12, y: 0.28 },
  { x: 0.34, y: 0.56 },
  { x: 0.17, y: 0.56 },
  { x: 0.44, y: 0.86 },
  { x: 0.08, y: 0.86 },
  { x: 0.08, y: 1 },
];

// The side and its mirror image, back up to the top.
const mirrorOutline = (side: Stroke): Stroke => [
  ...side,
  ...side.toReversed().map((p) => ({ x: -p.x, y: p.y })),
];

export const TREE_PRESET: Preset = {
  id: 'tree',
  label: 'Tree',
  strokes: [placeFigure(mirrorOutline(TREE_SIDE))],
};

export const PRESETS: readonly Preset[] = [
  YEAR_PRESET,
  HEART_PRESET,
  TREE_PRESET,
];
