'use client';

import { useQualityDetection } from '@/lib/quality/useQualityDetection';
import { useGlobeStore } from '@/store/useGlobeStore';
import { GlobeCanvas } from './GlobeCanvas';

export const Experience = () => {
  useQualityDetection();
  const quality = useGlobeStore((s) => s.quality);

  return (
    <div className="fixed inset-0 overflow-hidden overscroll-none">
      {quality !== null && <GlobeCanvas quality={quality} />}
    </div>
  );
};
