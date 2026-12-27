'use client';

import { PRESETS } from '@/lib/drawing/presets';
import { useSkyStore } from '@/store/useSkyStore';
import { PresetIcon } from './PresetIcon';

// Ready-made drawings; each one replaces what is on the pad.
export const PresetButtons = () => {
  const setStrokes = useSkyStore((s) => s.setStrokes);

  return (
    <div role="group" aria-label="Ready-made drawings" className="flex gap-1">
      {PRESETS.map(({ id, label, strokes }) => (
        <button
          key={id}
          type="button"
          aria-label={label}
          onClick={() => setStrokes(strokes)}
          className="grid h-10 w-10 place-items-center rounded-full text-white/80 transition-colors first:w-12 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)"
        >
          <PresetIcon strokes={strokes} />
        </button>
      ))}
    </div>
  );
};
