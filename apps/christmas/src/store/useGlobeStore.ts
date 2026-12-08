import { create } from 'zustand';
import { autoDowngradeOf } from '@/lib/quality/presets';
import type { QualityLevel, QualitySource } from '@/lib/quality/presets';

export type RendererBackend = 'webgpu' | 'webgl2';

interface GlobeState {
  // null until detection finishes; the canvas mounts after that.
  quality: QualityLevel | null;
  qualitySource: QualitySource;
  isCoarsePointer: boolean;
  backend: RendererBackend | null;
  initQuality: (
    level: QualityLevel,
    source: QualitySource,
    isCoarsePointer: boolean,
  ) => void;
  // WebGPURenderer may fall back to WebGL on its own; the preset follows it.
  setBackend: (backend: RendererBackend) => void;
  downgradeQuality: () => void;
}

// The frame budget only matters while auto quality can still step down.
export const selectCanDowngrade = (s: GlobeState): boolean =>
  s.qualitySource === 'auto' &&
  s.quality !== null &&
  autoDowngradeOf(s.quality) !== null;

export const useGlobeStore = create<GlobeState>()((set) => ({
  quality: null,
  qualitySource: 'auto',
  isCoarsePointer: false,
  backend: null,
  initQuality: (quality, qualitySource, isCoarsePointer) =>
    set({ quality, qualitySource, isCoarsePointer }),
  setBackend: (backend) =>
    set((s) =>
      backend === 'webgl2' && s.quality !== null
        ? { backend, quality: 'fallback' }
        : { backend },
    ),
  downgradeQuality: () =>
    set((s) => {
      // Returning the same state object makes zustand skip notifying listeners.
      if (s.qualitySource === 'param' || s.quality === null) return s;
      const next = autoDowngradeOf(s.quality);
      return next === null ? s : { quality: next };
    }),
}));
