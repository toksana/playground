import { faker } from '@faker-js/faker';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ADAPTER_TIMEOUT_MS,
  detectQuality,
  resolveStartQuality,
} from './detect';
import type { GpuEnvironment, GpuLike } from './detect';
import { QUALITY_LEVELS } from './presets';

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

describe('resolveStartQuality', () => {
  it('uses a pinned level without asking for an adapter', async () => {
    const level = faker.helpers.arrayElement(QUALITY_LEVELS);
    const requestAdapter = vi.fn(async () => null);
    const env = makeEnv({ gpu: makeGpu(requestAdapter) });

    const start = await resolveStartQuality(`?quality=${level}`, env);

    expect(start).toEqual({ level, source: 'param' });
    expect(requestAdapter).not.toHaveBeenCalled();
  });

  it('detects the level when nothing valid is pinned', async () => {
    const env = makeEnv({ isCoarsePointer: false });
    const search = faker.helpers.arrayElement([
      '',
      '?debug',
      `?quality=${faker.string.alpha(12)}`,
    ]);

    const start = await resolveStartQuality(search, env);

    expect(start).toEqual({ level: 'high', source: 'auto' });
  });
});
