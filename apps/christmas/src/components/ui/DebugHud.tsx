'use client';

import { useEffect, useState } from 'react';
import { createFpsCounter } from '@/lib/debug/fpsCounter';
import { QUALITY_PRESETS } from '@/lib/quality/presets';
import { useGlobeStore } from '@/store/useGlobeStore';

// Measures browser frames with its own rAF loop, so the scene stays free of
// debug code; R3F renders on the same rAF ticks. Updates twice a second.
const useFps = (): number | null => {
  const [fps, setFps] = useState<number | null>(null);

  useEffect(() => {
    const counter = createFpsCounter();
    let frame = requestAnimationFrame(function tick(now) {
      const measured = counter.record(now);
      if (measured !== null) setFps(Math.round(measured));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return fps;
};

// Below the quality badge, same corner and type.
export const DebugHud = () => {
  const quality = useGlobeStore((s) => s.quality);
  const fps = useFps();

  if (quality === null) return null;

  return (
    <p
      aria-hidden="true"
      className="pointer-events-none fixed top-[calc(max(0px,env(safe-area-inset-top))+2.5rem)] right-2 font-mono text-[10px] leading-none tracking-widest text-(--accent) uppercase opacity-60"
    >
      {`fps ${fps ?? '–'} · n ${QUALITY_PRESETS[quality].particleCount}`}
    </p>
  );
};
