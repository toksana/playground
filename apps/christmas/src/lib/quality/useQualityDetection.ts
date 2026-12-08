import { useEffect } from 'react';
import { useGlobeStore } from '@/store/useGlobeStore';
import { readBrowserEnvironment, resolveStartQuality } from './detect';

// Resolves the starting preset once on mount and stores it.
export const useQualityDetection = (): void => {
  const initQuality = useGlobeStore((s) => s.initQuality);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const env = readBrowserEnvironment();
      const { level, source } = await resolveStartQuality(
        window.location.search,
        env,
      );
      if (!cancelled) initQuality(level, source, env.isCoarsePointer);
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [initQuality]);
};
