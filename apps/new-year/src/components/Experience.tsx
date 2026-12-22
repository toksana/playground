'use client';

import { useQualityDetection } from '@/lib/quality/useQualityDetection';
import { useSkyStore } from '@/store/useSkyStore';
import { FireworkScene } from './FireworkScene';
import { DrawPad } from './pad/DrawPad';
import { SceneErrorBoundary } from './ui/SceneErrorBoundary';

export const Experience = () => {
  useQualityDetection();
  const quality = useSkyStore((s) => s.quality);

  return (
    <div className="fixed inset-0 overflow-hidden overscroll-none">
      {quality !== null && (
        <SceneErrorBoundary>
          <FireworkScene quality={quality} />
        </SceneErrorBoundary>
      )}
      <DrawPad />
    </div>
  );
};
