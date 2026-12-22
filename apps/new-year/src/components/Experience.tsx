'use client';

import { useDebugFlag } from '@/lib/debug/useDebugFlag';
import { QUALITY_PRESETS } from '@/lib/quality/presets';
import { useQualityDetection } from '@/lib/quality/useQualityDetection';
import { useSkyStore } from '@/store/useSkyStore';
import { FireworkScene } from './FireworkScene';
import { DrawPad } from './pad/DrawPad';
import { DebugPanel } from './ui/DebugPanel';
import { SceneErrorBoundary } from './ui/SceneErrorBoundary';

export const Experience = () => {
  useQualityDetection();
  const quality = useSkyStore((s) => s.quality);
  const isDebug = useDebugFlag();

  return (
    <div className="fixed inset-0 overflow-hidden overscroll-none">
      {quality !== null && (
        <SceneErrorBoundary>
          <FireworkScene quality={quality} />
          {isDebug && (
            <DebugPanel
              particleCount={QUALITY_PRESETS[quality].particleCount}
            />
          )}
        </SceneErrorBoundary>
      )}
      <DrawPad />
    </div>
  );
};
