import { readQualityParam } from '@/lib/debugFlags';
import { withTimeout } from '@/lib/withTimeout';
import type { QualityLevel, QualitySource } from './presets';

// The DOM lib ships no WebGPU types; this is the only part detection needs.
export interface GpuLike {
  requestAdapter: () => Promise<unknown>;
}

export interface GpuEnvironment {
  gpu: GpuLike | null;
  isCoarsePointer: boolean;
}

const COARSE_POINTER_QUERY = '(pointer: coarse)';

// The canvas waits for detection; a request that never settles must not
// leave the page black, so it counts as "no adapter" after this long.
export const ADAPTER_TIMEOUT_MS = 1500;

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

const requestsAdapter = async (gpu: GpuLike): Promise<boolean> =>
  (await gpu.requestAdapter()) != null;

const warnTimedOut = (): boolean => {
  console.warn(`WebGPU adapter: no answer in ${ADAPTER_TIMEOUT_MS} ms`);
  return false;
};

const hasAdapter = async (gpu: GpuLike): Promise<boolean> => {
  try {
    return await withTimeout(
      requestsAdapter(gpu),
      ADAPTER_TIMEOUT_MS,
      warnTimedOut,
    );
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

export interface StartQuality {
  level: QualityLevel;
  source: QualitySource;
}

// ?quality= wins and skips detection; otherwise the device decides.
export const resolveStartQuality = async (
  search: string,
  env: GpuEnvironment,
): Promise<StartQuality> => {
  const pinned = readQualityParam(search);
  if (pinned !== null) return { level: pinned, source: 'param' };
  return { level: await detectQuality(env), source: 'auto' };
};
