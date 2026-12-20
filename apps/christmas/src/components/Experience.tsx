'use client';

import { useEffect } from 'react';
import { useDebugFlag } from '@/lib/debug/useDebugFlag';
import { useQualityDetection } from '@/lib/quality/useQualityDetection';
import { useAudioStore } from '@/store/useAudioStore';
import { useGlobeStore } from '@/store/useGlobeStore';
import { GlobeCanvas } from './GlobeCanvas';
import { CardButton } from './ui/CardButton';
import { CardEditor } from './ui/CardEditor';
import { DebugHud } from './ui/DebugHud';
import { GlobeErrorBoundary } from './ui/GlobeErrorBoundary';
import { IntroOverlay } from './ui/IntroOverlay';
import { MuteButton } from './ui/MuteButton';
import { QualityBadge } from './ui/QualityBadge';

export const Experience = () => {
  useQualityDetection();
  const quality = useGlobeStore((s) => s.quality);
  const isDebug = useDebugFlag();
  // The saved mute setting is read on the client only (SSR has no storage).
  useEffect(() => useAudioStore.getState().hydrate(), []);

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
      <IntroOverlay />
    </div>
  );
};
