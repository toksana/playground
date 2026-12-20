'use client';

import { trackEvent } from '@playground/shared/analytics';
import { useGlobeStore } from '@/store/useGlobeStore';

// Shown to the sender once the globe is playing and the editor is closed.
export const CardButton = () => {
  const isVisible = useGlobeStore(
    (s) => s.phase === 'playing' && !s.isRecipient && !s.isEditorOpen,
  );
  const openEditor = useGlobeStore((s) => s.openEditor);

  if (!isVisible) return null;

  const open = (): void => {
    trackEvent('card_editor_open');
    openEditor();
  };

  return (
    <button
      type="button"
      onClick={open}
      className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 h-11 -translate-x-1/2 rounded-full border border-(--accent)/30 bg-black/40 px-6 text-sm tracking-widest whitespace-nowrap text-(--accent) uppercase backdrop-blur transition-colors select-none active:bg-(--accent)/20"
    >
      Make a card
    </button>
  );
};
