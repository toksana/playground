import { useEffect, useState } from 'react';
import { createFpsCounter } from '@/lib/debug/fpsCounter';

// Measures browser frames with its own rAF loop, so the scene stays free of
// debug code; R3F renders on the same rAF ticks. Updates twice a second.
export const useFps = (): number | null => {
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
