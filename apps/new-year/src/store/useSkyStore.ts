import { create } from 'zustand';
import { autoDowngradeOf } from '@/lib/quality/presets';
import type { QualityLevel, QualitySource } from '@/lib/quality/presets';
import type { Stroke } from '@/lib/drawing/types';

export type RendererBackend = 'webgpu' | 'webgl2';

// 'flying' until half way through the decay, then 'fading': the next launch
// is allowed while the last sparks still fall.
export type SalvoStage = 'idle' | 'flying' | 'fading';

export interface Salvo {
  // Grows by one per launch; the scene restarts when it changes.
  id: number;
  stage: SalvoStage;
  // The drawing as it was at launch: the pad may change mid-flight.
  strokes: readonly Stroke[];
  // Index into PALETTES, also as it was at launch.
  palette: number;
}

interface SkyState {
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
  // The drawing on the pad, in pad units; the stroke being drawn is not here.
  strokes: readonly Stroke[];
  addStroke: (stroke: Stroke) => void;
  // Replaces the drawing, e.g. with a preset.
  setStrokes: (strokes: readonly Stroke[]) => void;
  // Colours of the next launch: an index into PALETTES.
  palette: number;
  setPalette: (palette: number) => void;
  undo: () => void;
  clear: () => void;
  salvo: Salvo;
  launch: () => void;
  // Both are ignored for a salvo that is no longer the latest one.
  markFading: (id: number) => void;
  markDone: (id: number) => void;
}

// The frame budget only matters while auto quality can still step down.
export const selectCanDowngrade = (s: SkyState): boolean =>
  s.qualitySource === 'auto' &&
  s.quality !== null &&
  autoDowngradeOf(s.quality) !== null;

export const selectHasDrawing = (s: SkyState): boolean => s.strokes.length > 0;

export const selectCanLaunch = (s: SkyState): boolean =>
  selectHasDrawing(s) && s.salvo.stage !== 'flying';

const IDLE_SALVO: Salvo = { id: 0, stage: 'idle', strokes: [], palette: 0 };

const advanceSalvo = (
  s: SkyState,
  id: number,
  stage: SalvoStage,
): Partial<SkyState> | SkyState =>
  s.salvo.id === id ? { salvo: { ...s.salvo, stage } } : s;

export const useSkyStore = create<SkyState>()((set) => ({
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
  strokes: [],
  addStroke: (stroke) =>
    set((s) => (stroke.length > 0 ? { strokes: [...s.strokes, stroke] } : s)),
  setStrokes: (strokes) => set({ strokes }),
  palette: 0,
  setPalette: (palette) => set({ palette }),
  undo: () => set((s) => ({ strokes: s.strokes.slice(0, -1) })),
  clear: () => set({ strokes: [] }),
  salvo: IDLE_SALVO,
  launch: () =>
    set((s) =>
      selectCanLaunch(s)
        ? {
            salvo: {
              id: s.salvo.id + 1,
              stage: 'flying',
              strokes: s.strokes,
              palette: s.palette,
            },
          }
        : s,
    ),
  markFading: (id) => set((s) => advanceSalvo(s, id, 'fading')),
  markDone: (id) => set((s) => advanceSalvo(s, id, 'idle')),
}));
