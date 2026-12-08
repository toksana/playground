'use client';

import { useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { createFrameBudget } from '@/lib/quality/frameBudget';
import { useOnPageShown } from '@/lib/usePageVisible';
import { useGlobeStore } from '@/store/useGlobeStore';

const MS_PER_SECOND = 1000;

// Steps quality down when the average frame time stays over budget.
// Mounted only while a downgrade is possible (see selectCanDowngrade).
export const FrameBudgetMonitor = () => {
  const downgradeQuality = useGlobeStore((s) => s.downgradeQuality);
  const [budget] = useState(() => createFrameBudget());

  // Frames right after a tab comes back are not representative.
  useOnPageShown(budget.reset);

  useFrame((_, delta) => {
    if (budget.record(delta * MS_PER_SECOND) === 'over') downgradeQuality();
  });

  return null;
};
