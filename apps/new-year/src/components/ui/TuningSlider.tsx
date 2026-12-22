'use client';

import { useState } from 'react';
import type { TuningRange } from '@/lib/fireworks/tuningRanges';
import { tuning } from '@/lib/fireworks/tuning';

// Writes straight into the live tuning; React only shows the number.
export const TuningSlider = ({ name, min, max, step }: TuningRange) => {
  const [value, setValue] = useState(tuning[name]);

  return (
    <label className="grid grid-cols-[7rem_1fr_3rem] items-center gap-2">
      <span className="truncate">{name}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => {
          const next = Number(event.target.value);
          tuning[name] = next;
          setValue(next);
        }}
        className="accent-(--accent)"
      />
      <span className="text-right tabular-nums">{value}</span>
    </label>
  );
};
