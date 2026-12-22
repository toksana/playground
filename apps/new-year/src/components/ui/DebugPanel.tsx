'use client';

import { useState } from 'react';
import { resetTuning } from '@/lib/fireworks/tuning';
import { TUNING_RANGES } from '@/lib/fireworks/tuningRanges';
import { TuningSlider } from './TuningSlider';
import { useFps } from './useFps';

// ?debug only: live sliders over the firework numbers, fps and spark count.
export const DebugPanel = ({ particleCount }: { particleCount: number }) => {
  const fps = useFps();
  const [isOpen, setIsOpen] = useState(true);
  // Bumped on reset so the sliders re-read the restored values.
  const [generation, setGeneration] = useState(0);

  return (
    <aside className="fixed top-[calc(max(0px,env(safe-area-inset-top))+2.5rem)] right-2 w-80 max-w-[calc(100vw-1rem)] rounded-lg bg-black/70 p-2 font-mono text-[10px] text-white/80 backdrop-blur">
      <div className="flex items-center justify-between gap-2 text-(--accent) uppercase">
        <span>{`fps ${fps ?? '–'} · n ${particleCount}`}</span>
        <button type="button" onClick={() => setIsOpen((open) => !open)}>
          {isOpen ? 'hide' : 'tune'}
        </button>
      </div>
      {isOpen && (
        <div key={generation} className="mt-2 flex flex-col gap-1">
          {TUNING_RANGES.map((range) => (
            <TuningSlider key={range.name} {...range} />
          ))}
          <button
            type="button"
            onClick={() => {
              resetTuning();
              setGeneration((n) => n + 1);
            }}
            className="mt-1 self-end text-(--accent) uppercase"
          >
            reset
          </button>
        </div>
      )}
    </aside>
  );
};
