'use client';

import { PALETTES } from '@/lib/fireworks/palettes';
import { useSkyStore } from '@/store/useSkyStore';

// The colours of the next launch; a salvo in the air keeps its own.
export const PaletteSwatches = () => {
  const selected = useSkyStore((s) => s.palette);
  const setPalette = useSkyStore((s) => s.setPalette);

  return (
    <div role="group" aria-label="Firework colours" className="flex gap-1">
      {PALETTES.map(({ id, label, main, accent }, index) => (
        <button
          key={id}
          type="button"
          aria-label={label}
          aria-pressed={index === selected}
          onClick={() => setPalette(index)}
          className="group grid size-10 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)"
        >
          <span
            className="ring-offset-background size-6 rounded-full ring-white/80 ring-offset-2 group-aria-pressed:ring-2"
            style={{
              background: `linear-gradient(135deg, ${main}, ${accent})`,
            }}
          />
        </button>
      ))}
    </div>
  );
};
