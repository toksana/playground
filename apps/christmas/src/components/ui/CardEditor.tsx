'use client';

import { MAX_MSG, MAX_TO, parseCard } from '@/lib/card/schema';
import { useGlobeStore } from '@/store/useGlobeStore';
import { HatSwatches } from './HatSwatches';
import { PANEL_POSITION_CLASS } from './panelPosition';
import { ShareButton } from './ShareButton';

// 16px text: iOS zooms into smaller inputs on focus.
const FIELD_CLASS =
  'w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-base text-white placeholder:text-white/40 focus:border-(--accent) focus:outline-none';

// Bottom sheet over the lower part of the globe; every edit shows on the
// plaque and Santa's hat at once.
export const CardEditor = () => {
  const isOpen = useGlobeStore((s) => s.isEditorOpen);
  const card = useGlobeStore((s) => s.card);
  const setCard = useGlobeStore((s) => s.setCard);
  const closeEditor = useGlobeStore((s) => s.closeEditor);

  if (!isOpen || card === null) return null;

  return (
    <section
      role="dialog"
      aria-label="Make a card"
      className={`${PANEL_POSITION_CLASS} flex flex-col gap-3 rounded-t-3xl border border-white/10 bg-black/75 px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] backdrop-blur-md landscape:xl:rounded-3xl`}
    >
      <header className="flex items-center justify-between">
        <h2 className="text-sm tracking-widest text-(--accent) uppercase">
          A globe for someone
        </h2>
        <button
          type="button"
          aria-label="Close"
          onClick={closeEditor}
          className="-mr-2 grid size-11 place-items-center text-xl text-white/70"
        >
          ×
        </button>
      </header>
      <input
        aria-label="Their name"
        placeholder="Their name"
        value={card.to}
        maxLength={MAX_TO}
        onChange={(e) => setCard({ ...card, to: e.target.value })}
        className={FIELD_CLASS}
      />
      <textarea
        aria-label="Message"
        placeholder="A few warm words (optional)"
        value={card.msg}
        maxLength={MAX_MSG}
        rows={2}
        onChange={(e) => setCard({ ...card, msg: e.target.value })}
        className={`${FIELD_CLASS} resize-none`}
      />
      <HatSwatches
        value={card.hat}
        onChange={(hat) => setCard({ ...card, hat })}
      />
      <ShareButton card={parseCard(card)} />
    </section>
  );
};
