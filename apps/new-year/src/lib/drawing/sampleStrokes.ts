import type { Point, Stroke } from './types';

// Uniform in [0, 1); passed in so tests can pin it.
export type Random = () => number;

export interface SampleOptions {
  // Largest sideways offset from the line, world units.
  spread: number;
  // Largest offset along z, world units.
  depth: number;
  // A tap (a stroke without length) becomes a circle this big.
  tapRadius: number;
}

// Values per target in the output: x, y, z.
export const TARGET_STRIDE = 3;

// Corners of the polygon a tap is drawn as.
const TAP_SEGMENTS = 24;

// Shorter than this, a stroke counts as a tap.
const MIN_STROKE_LENGTH = 1e-6;

interface Segment {
  a: Point;
  b: Point;
  length: number;
}

const distance = (a: Point, b: Point): number =>
  Math.hypot(b.x - a.x, b.y - a.y);

const segmentsOf = (stroke: Stroke): Segment[] =>
  stroke
    .slice(1)
    .map((b, i) => ({ a: stroke[i], b, length: distance(stroke[i], b) }))
    .filter((segment) => segment.length > 0);

const lengthOf = (segments: readonly Segment[]): number =>
  segments.reduce((sum, segment) => sum + segment.length, 0);

const tapCircle = (center: Point, radius: number): Stroke =>
  Array.from({ length: TAP_SEGMENTS + 1 }, (_, i) => {
    const angle = (2 * Math.PI * i) / TAP_SEGMENTS;
    return {
      x: center.x + radius * Math.cos(angle),
      y: center.y + radius * Math.sin(angle),
    };
  });

const strokeSegments = (stroke: Stroke, tapRadius: number): Segment[] => {
  const segments = segmentsOf(stroke);
  if (lengthOf(segments) >= MIN_STROKE_LENGTH) return segments;
  return segmentsOf(tapCircle(stroke[0], tapRadius));
};

// Uniform in [-1, 1).
const signed = (random: Random): number => 2 * random() - 1;

const writeSample = (
  out: Float32Array,
  k: number,
  { a, b, length }: Segment,
  along: number,
  { spread, depth }: SampleOptions,
  random: Random,
): void => {
  const t = Math.min(Math.max(along / length, 0), 1);
  // Unit normal of the segment: the offset goes across the line, not along.
  const nx = -(b.y - a.y) / length;
  const ny = (b.x - a.x) / length;
  const offset = signed(random) * spread;
  out[k * TARGET_STRIDE] = a.x + (b.x - a.x) * t + nx * offset;
  out[k * TARGET_STRIDE + 1] = a.y + (b.y - a.y) * t + ny * offset;
  out[k * TARGET_STRIDE + 2] = signed(random) * depth;
};

// No length to spread over (only taps with a zero radius): every target
// sits on the first point, or at the origin for an empty drawing.
const fillAt = (out: Float32Array, point: Point | undefined): Float32Array => {
  if (point === undefined) return out;
  for (let k = 0; k < out.length; k += TARGET_STRIDE) {
    out[k] = point.x;
    out[k + 1] = point.y;
  }
  return out;
};

// Exactly `count` targets spaced evenly along all strokes, so each stroke
// gets a share proportional to its length. Plain loops: this runs over
// hundreds of thousands of targets on every launch.
export const sampleStrokes = (
  strokes: readonly Stroke[],
  count: number,
  options: SampleOptions,
  random: Random,
): Float32Array => {
  const out = new Float32Array(count * TARGET_STRIDE);
  const visible = strokes.filter((stroke) => stroke.length > 0);
  const segments = visible.flatMap((s) => strokeSegments(s, options.tapRadius));
  if (segments.length === 0) return fillAt(out, visible.at(0)?.at(0));
  const step = lengthOf(segments) / count;
  let index = 0;
  let start = 0;
  for (let k = 0; k < count; k += 1) {
    const at = (k + 0.5) * step;
    while (index < segments.length - 1 && at > start + segments[index].length) {
      start += segments[index].length;
      index += 1;
    }
    writeSample(out, k, segments[index], at - start, options, random);
  }
  return out;
};
