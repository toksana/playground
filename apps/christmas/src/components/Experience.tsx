'use client';

import { useDebugFlag } from '@/lib/debug/useDebugFlag';
import { useQualityDetection } from '@/lib/quality/useQualityDetection';
import { useGlobeStore } from '@/store/useGlobeStore';
import { GlobeCanvas } from './GlobeCanvas';
import { DebugHud } from './ui/DebugHud';
import { GlobeErrorBoundary } from './ui/GlobeErrorBoundary';
import { IntroOverlay } from './ui/IntroOverlay';
import { QualityBadge } from './ui/QualityBadge';

export const Experience = () => {
  useQualityDetection();
  const quality = useGlobeStore((s) => s.quality);
  const isDebug = useDebugFlag();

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
      <IntroOverlay />
    </div>
  );
};
