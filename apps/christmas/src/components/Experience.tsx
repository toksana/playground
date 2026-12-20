'use client';

import { useEffect } from 'react';
import type { Card } from '@/lib/card/schema';
import { useDebugFlag } from '@/lib/debug/useDebugFlag';
import { useQualityDetection } from '@/lib/quality/useQualityDetection';
import { useAudioStore } from '@/store/useAudioStore';
import { useGlobeStore } from '@/store/useGlobeStore';
import { GlobeCanvas } from './GlobeCanvas';
import { CardButton } from './ui/CardButton';
import { CardEditor } from './ui/CardEditor';
import { DebugHud } from './ui/DebugHud';
import { GlobeErrorBoundary } from './ui/GlobeErrorBoundary';
import { GreetingOverlay } from './ui/GreetingOverlay';
import { IntroOverlay } from './ui/IntroOverlay';
import { MuteButton } from './ui/MuteButton';
import { QualityBadge } from './ui/QualityBadge';

interface ExperienceProps {
  // Set on a /c/<code> page: the globe someone sent.
  card?: Card;
}

export const Experience = ({ card }: ExperienceProps) => {
  useQualityDetection();
  const quality = useGlobeStore((s) => s.quality);
  const isDebug = useDebugFlag();
  // The saved mute setting is read on the client only (SSR has no storage).
  useEffect(() => useAudioStore.getState().hydrate(), []);
  // The canvas mounts after quality detection, so it already sees the card.
  useEffect(() => {
    if (card !== undefined) useGlobeStore.getState().initRecipient(card);
  }, [card]);

  return (
    <div className="fixed inset-0 overflow-hidden overscroll-none">
      {quality !== null && (
        <GlobeErrorBoundary>
          <GlobeCanvas quality={quality} />
          {isDebug && (
            <>
              <QualityBadge />
              <DebugHud />
            </>
          )}
        </GlobeErrorBoundary>
      )}
      <MuteButton />
      <CardButton />
      <CardEditor />
      {card !== undefined && <GreetingOverlay card={card} />}
      <IntroOverlay isRecipient={card !== undefined} />
    </div>
  );
};
