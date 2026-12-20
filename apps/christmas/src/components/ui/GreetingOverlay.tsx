'use client';

import { useState } from 'react';
import Link from 'next/link';
import { trackEvent } from '@playground/shared/analytics';
import type { Card } from '@/lib/card/schema';
import { useGlobeStore } from '@/store/useGlobeStore';
import { PANEL_POSITION_CLASS } from './panelPosition';

interface GreetingOverlayProps {
  card: Card;
}

// The recipient's message: fades in a moment after the first shake, so
// the snow flies first. Dismissable, to enjoy the globe on its own.
export const GreetingOverlay = ({ card }: GreetingOverlayProps) => {
  const isPlaying = useGlobeStore((s) => s.phase === 'playing');
  const [isDismissed, setDismissed] = useState(false);

  if (!isPlaying || isDismissed) return null;

  return (
    <section
      aria-live="polite"
      className={`${PANEL_POSITION_CLASS} animate-greeting-in px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] landscape:xl:p-0`}
    >
      <div className="relative flex flex-col items-center gap-3 rounded-3xl border border-white/10 bg-black/65 px-6 py-5 text-center backdrop-blur-md">
        <button
          type="button"
          aria-label="Close"
          onClick={() => setDismissed(true)}
          className="absolute top-1 right-1 grid size-11 place-items-center text-xl text-white/60"
        >
          ×
        </button>
        <p className="text-xs tracking-[0.25em] text-(--accent) uppercase">
          For {card.to}
        </p>
        {card.msg.length > 0 && (
          <p className="text-lg leading-snug text-balance text-white">
            {card.msg}
          </p>
        )}
        <Link
          href="/"
          onClick={() => trackEvent('make_own_card_click')}
          className="grid h-11 place-items-center rounded-full border border-(--accent)/40 px-6 text-sm text-(--accent) transition-colors active:bg-(--accent)/20"
        >
          Make your own globe
        </Link>
      </div>
    </section>
  );
};
