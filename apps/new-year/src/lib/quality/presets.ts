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
  // WebGL 2 backend of WebGPURenderer: compute runs as transform feedback.
  forceWebGL: boolean;
  particleCount: number;
  maxDpr: number;
  // Resolution of the glow as a share of the screen's; it is blurry anyway.
  bloomScale: number;
}

export const QUALITY_PRESETS: Readonly<Record<QualityLevel, QualityPreset>> = {
  high: {
    level: 'high',
    forceWebGL: false,
    particleCount: 200_000,
    maxDpr: 2,
    bloomScale: 0.5,
  },
  low: {
    level: 'low',
    forceWebGL: false,
    particleCount: 60_000,
    maxDpr: 1.5,
    bloomScale: 0.25,
  },
  fallback: {
    level: 'fallback',
    forceWebGL: true,
    particleCount: 20_000,
    maxDpr: 1,
    bloomScale: 0.25,
  },
};

// Phones and tablets: dense screens, small GPUs.
export const COARSE_POINTER_MAX_DPR = 1.5;

// The frame budget only steps down within the same backend: switching to
// WebGL would mean recreating the renderer.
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
