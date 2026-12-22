import { faker } from '@faker-js/faker';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { withTimeout } from './withTimeout';

const never = <T>(): Promise<T> => new Promise<T>(() => {});

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('withTimeout', () => {
  it('resolves with the promise value when it settles in time', async () => {
    const value = faker.string.uuid();
    const onTimeout = vi.fn(() => faker.string.uuid());

    const result = await withTimeout(Promise.resolve(value), 100, onTimeout);

    expect(result).toBe(value);
    expect(onTimeout).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('resolves with the timeout value once the time is up', async () => {
    const ms = faker.number.int({ min: 1, max: 5_000 });
    const fallback = faker.string.uuid();

    const pending = withTimeout(never<string>(), ms, () => fallback);
    await vi.advanceTimersByTimeAsync(ms);

    await expect(pending).resolves.toBe(fallback);
  });

  it('does not time out a moment before the limit', async () => {
    const ms = faker.number.int({ min: 2, max: 5_000 });
    const onTimeout = vi.fn(() => 'late');

    void withTimeout(never<string>(), ms, onTimeout);
    await vi.advanceTimersByTimeAsync(ms - 1);

    expect(onTimeout).not.toHaveBeenCalled();
  });

  it('passes a rejection through and clears the timer', async () => {
    const message = faker.lorem.sentence();

    const pending = withTimeout(
      Promise.reject(new Error(message)),
      100,
      () => 'unused',
    );

    await expect(pending).rejects.toThrow(message);
    expect(vi.getTimerCount()).toBe(0);
  });
});
