'use client';

import { HAT_COLORS } from '@/lib/card/palette';

const HAT_NAMES = ['Red', 'Green', 'Blue', 'Gold', 'Plum'] as const;

interface HatSwatchesProps {
  value: number;
  onChange: (hat: number) => void;
}

// 44px round swatches; the picked one gets a frost ring.
export const HatSwatches = ({ value, onChange }: HatSwatchesProps) => (
  <div role="radiogroup" aria-label="Santa's hat" className="flex gap-2">
    {HAT_COLORS.map((color, index) => (
      <button
        key={color}
        type="button"
        role="radio"
        aria-checked={index === value}
        aria-label={`${HAT_NAMES[index]} hat`}
        onClick={() => onChange(index)}
        className="size-11 rounded-full border-2 border-white/20 transition-shadow aria-checked:border-white aria-checked:ring-2 aria-checked:ring-(--accent)"
        style={{ backgroundColor: color }}
      />
    ))}
  </div>
);
