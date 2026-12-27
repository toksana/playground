import { strokesToPath, strokesToViewBox } from '@/lib/drawing/strokePath';
import type { Stroke } from '@/lib/drawing/types';

interface PresetIconProps {
  strokes: readonly Stroke[];
}

// Drawn from the preset's own strokes, so the icon always matches the pad.
export const PresetIcon = ({ strokes }: PresetIconProps) => (
  <svg
    aria-hidden
    viewBox={strokesToViewBox(strokes)}
    className="h-6 w-full fill-none stroke-current"
  >
    <path
      d={strokesToPath(strokes)}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
);
