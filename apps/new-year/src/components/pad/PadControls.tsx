'use client';

import {
  selectCanLaunch,
  selectHasDrawing,
  useSkyStore,
} from '@/store/useSkyStore';
import { PadButton } from './PadButton';

export const PadControls = () => {
  const hasDrawing = useSkyStore(selectHasDrawing);
  const canLaunch = useSkyStore(selectCanLaunch);
  const undo = useSkyStore((s) => s.undo);
  const clear = useSkyStore((s) => s.clear);
  const launch = useSkyStore((s) => s.launch);

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <PadButton onClick={undo} disabled={!hasDrawing}>
        Undo
      </PadButton>
      <PadButton onClick={clear} disabled={!hasDrawing}>
        Clear
      </PadButton>
      <PadButton onClick={launch} disabled={!canLaunch} isPrimary>
        Launch
      </PadButton>
    </div>
  );
};
