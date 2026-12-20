import { create } from 'zustand';
import { DEFAULT_HAT_INDEX, hatColorOf } from '@/lib/card/palette';
import type { Card } from '@/lib/card/schema';
import { DEFAULT_PLAQUE_TEXT } from '@/lib/globe/config';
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
  // The sender's draft (text may still be invalid) or the received card.
  card: Card | null;
  // True on a /c/<code> page: the card came in a link.
  isRecipient: boolean;
  isEditorOpen: boolean;
  setCard: (card: Card) => void;
  initRecipient: (card: Card) => void;
  openEditor: () => void;
  closeEditor: () => void;
}

// A draft starts with an empty name and the classic hat.
export const EMPTY_CARD: Card = { to: '', msg: '', hat: DEFAULT_HAT_INDEX };

export const selectHatColor = (s: GlobeState): string =>
  hatColorOf(s.card?.hat ?? DEFAULT_HAT_INDEX);

// The plaque shows the name as it is typed, or the default when empty.
export const selectPlaqueText = (s: GlobeState): string => {
  const name = s.card?.to.trim() ?? '';
  return name.length > 0 ? name : DEFAULT_PLAQUE_TEXT;
};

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
  card: null,
  isRecipient: false,
  isEditorOpen: false,
  setCard: (card) => set({ card }),
  initRecipient: (card) => set({ card, isRecipient: true }),
  openEditor: () =>
    set((s) => ({ isEditorOpen: true, card: s.card ?? EMPTY_CARD })),
  closeEditor: () => set({ isEditorOpen: false }),
}));
