import type { QualityLevel } from './presets';

// The DOM lib ships no WebGPU types; this is the only part detection needs.
export interface GpuLike {
  requestAdapter: () => Promise<unknown>;
}

export interface GpuEnvironment {
  gpu: GpuLike | null;
  isCoarsePointer: boolean;
}

const COARSE_POINTER_QUERY = '(pointer: coarse)';

const isGpuLike = (value: unknown): value is GpuLike =>
  typeof value === 'object' &&
  value !== null &&
  'requestAdapter' in value &&
  typeof value.requestAdapter === 'function';

export const readBrowserEnvironment = (): GpuEnvironment => {
  const gpu: unknown = 'gpu' in navigator ? navigator.gpu : null;
  return {
    gpu: isGpuLike(gpu) ? gpu : null,
    isCoarsePointer: window.matchMedia(COARSE_POINTER_QUERY).matches,
  };
};

const hasAdapter = async (gpu: GpuLike): Promise<boolean> => {
  try {
    return (await gpu.requestAdapter()) != null;
  } catch (error) {
    // Blocklisted GPUs and some in-app browsers reject instead of resolving null.
    if (error instanceof Error) console.warn('WebGPU adapter:', error.message);
    return false;
  }
};

export const detectQuality = async (
  env: GpuEnvironment,
): Promise<QualityLevel> => {
  if (env.gpu === null || !(await hasAdapter(env.gpu))) return 'fallback';
  return env.isCoarsePointer ? 'low' : 'high';
};
