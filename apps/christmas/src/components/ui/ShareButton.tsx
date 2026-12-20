'use client';

import { trackEvent } from '@playground/shared/analytics';
import { shareCard } from '@/lib/card/share';
import type { ShareMode } from '@/lib/card/share';
import type { Card } from '@/lib/card/schema';
import { buildCardUrl, buildShareText } from '@/lib/card/shareUrl';
import { useToast } from '@/lib/ui/useToast';
import { Toast } from './Toast';

const DONE_TEXT: Record<ShareMode, string> = {
  share: 'Shared',
  clipboard: 'Link copied',
};
const FAILED_TEXT = 'Could not share, try again';

interface ShareButtonProps {
  // null while the card cannot be sent (no name yet).
  card: Card | null;
}

export const ShareButton = ({ card }: ShareButtonProps) => {
  const toast = useToast();

  const share = async (): Promise<void> => {
    if (card === null) return;
    try {
      const mode = await shareCard(buildCardUrl(card), buildShareText(card));
      trackEvent('card_share', { mode });
      toast.show(DONE_TEXT[mode]);
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      toast.show(FAILED_TEXT);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={share}
        disabled={card === null}
        className="h-11 rounded-full bg-(--accent) px-6 font-medium text-black transition-opacity disabled:opacity-40"
      >
        Share the globe
      </button>
      <Toast text={toast.text} />
    </>
  );
};
