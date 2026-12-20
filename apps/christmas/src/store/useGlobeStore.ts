import { create } from 'zustand';
import { isMotionAllowed } from '@/lib/input/motionPermission';
import type { MotionAccess } from '@/lib/input/motionPermission';
import { autoDowngradeOf } from '@/lib/quality/presets';
import type { QualityLevel, QualitySource } from '@/lib/quality/presets';

export type RendererBackend = 'webgpu' | 'webgl2';

// 'intro' until the Shake button is tapped.
export type GlobePhase = 'intro' | 'playing';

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
  phase: GlobePhase;
  // Phone motion shakes the globe only once the browser lets it.
  isMotionOn: boolean;
  start: () => void;
  setMotionAccess: (access: MotionAccess) => void;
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
  phase: 'intro',
  isMotionOn: false,
  start: () => set({ phase: 'playing' }),
  setMotionAccess: (access) => set({ isMotionOn: isMotionAllowed(access) }),
}));
