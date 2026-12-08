import { faker } from '@faker-js/faker';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ADAPTER_TIMEOUT_MS, detectQuality } from './detect';
import type { GpuEnvironment, GpuLike } from './detect';

const makeGpu = (requestAdapter: GpuLike['requestAdapter']): GpuLike => ({
  requestAdapter,
});

const makeEnv = (overrides: Partial<GpuEnvironment> = {}): GpuEnvironment => ({
  gpu: makeGpu(async () => ({ id: faker.string.uuid() })),
  isCoarsePointer: faker.datatype.boolean(),
  ...overrides,
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('detectQuality', () => {
  it('falls back to WebGL without navigator.gpu', async () => {
    const env = makeEnv({ gpu: null });

    const level = await detectQuality(env);

    expect(level).toBe('fallback');
  });

  it('falls back to WebGL when no adapter is available', async () => {
    const env = makeEnv({ gpu: makeGpu(async () => null) });

    const level = await detectQuality(env);

    expect(level).toBe('fallback');
  });

  it('falls back to WebGL when requesting an adapter throws', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const message = faker.lorem.sentence();
    const env = makeEnv({
      gpu: makeGpu(async () => {
        throw new Error(message);
      }),
    });

    const level = await detectQuality(env);

    expect(level).toBe('fallback');
    expect(warn).toHaveBeenCalledWith('WebGPU adapter:', message);
  });

  it('starts desktops on high and touch devices on low', async () => {
    const desktop = makeEnv({ isCoarsePointer: false });
    const touch = makeEnv({ isCoarsePointer: true });

    const levels = await Promise.all([desktop, touch].map(detectQuality));

    expect(levels).toEqual(['high', 'low']);
  });

  it('falls back to WebGL when the adapter request never settles', async () => {
    vi.useFakeTimers();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const env = makeEnv({ gpu: makeGpu(() => new Promise(() => {})) });

    const pending = detectQuality(env);
    await vi.advanceTimersByTimeAsync(ADAPTER_TIMEOUT_MS);

    await expect(pending).resolves.toBe('fallback');
    expect(warn).toHaveBeenCalledOnce();
  });
});
