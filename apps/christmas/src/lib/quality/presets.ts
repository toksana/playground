export type QualityLevel = 'high' | 'low' | 'fallback';

// 'param' = pinned by ?quality=, never changed by the frame budget.
export type QualitySource = 'auto' | 'param';

export const QUALITY_LEVELS = [
  'high',
  'low',
  'fallback',
] as const satisfies readonly QualityLevel[];

export interface QualityPreset {
  level: QualityLevel;
  // WebGL 2 backend of WebGPURenderer; no storage atomics, so no real heightmap.
  forceWebGL: boolean;
  particleCount: number;
  // Cells per side of the drift heightmap; null = fake drift on a timer.
  heightmapSize: number | null;
  maxDpr: number;
}

export const QUALITY_PRESETS: Readonly<Record<QualityLevel, QualityPreset>> = {
  high: {
    level: 'high',
    forceWebGL: false,
    particleCount: 20_000,
    heightmapSize: 128,
    maxDpr: 2,
  },
  low: {
    level: 'low',
    forceWebGL: false,
    particleCount: 8_000,
    heightmapSize: 64,
    maxDpr: 1.5,
  },
  fallback: {
    level: 'fallback',
    forceWebGL: true,
    particleCount: 3_000,
    heightmapSize: null,
    maxDpr: 1,
  },
};

// Phones and tablets: dense screens, small GPUs.
export const COARSE_POINTER_MAX_DPR = 1.5;

// The frame budget only steps down within the same backend: switching to
// WebGL would mean recreating the renderer and losing the simulation.
const AUTO_DOWNGRADE: Readonly<Partial<Record<QualityLevel, QualityLevel>>> = {
  high: 'low',
};

export const autoDowngradeOf = (level: QualityLevel): QualityLevel | null =>
  AUTO_DOWNGRADE[level] ?? null;

export const maxDprFor = (
  preset: QualityPreset,
  isCoarsePointer: boolean,
): number =>
  isCoarsePointer
    ? Math.min(preset.maxDpr, COARSE_POINTER_MAX_DPR)
    : preset.maxDpr;

export const parseQualityLevel = (
  value: string | null | undefined,
): QualityLevel | null =>
  QUALITY_LEVELS.find((level) => level === value?.trim().toLowerCase()) ?? null;
