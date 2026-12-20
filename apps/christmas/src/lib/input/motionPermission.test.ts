import { faker } from '@faker-js/faker';
import { describe, expect, it, vi } from 'vitest';
import { isMotionAllowed, requestMotionAccess } from './motionPermission';
import type { MotionAccess } from './motionPermission';

const promptAnswering = (answer: unknown) => ({
  requestPermission: vi.fn(async () => answer),
});

describe('requestMotionAccess', () => {
  it('is unsupported without DeviceMotionEvent', async () => {
    // Act
    const access = await requestMotionAccess(undefined);

    // Assert
    expect(access).toBe('unsupported');
  });

  it('needs no permission where there is no prompt', async () => {
    // Arrange
    const ctor = { [faker.lorem.word()]: faker.lorem.word() };

    // Act
    const access = await requestMotionAccess(ctor);

    // Assert
    expect(access).toBe('not-needed');
  });

  it('asks once and passes on a grant', async () => {
    // Arrange
    const ctor = promptAnswering('granted');

    // Act
    const access = await requestMotionAccess(ctor);

    // Assert
    expect(access).toBe('granted');
    expect(ctor.requestPermission).toHaveBeenCalledTimes(1);
  });

  it('asks before its first await, while the tap still counts', () => {
    // Arrange
    const ctor = promptAnswering('granted');

    // Act
    void requestMotionAccess(ctor);

    // Assert
    expect(ctor.requestPermission).toHaveBeenCalledTimes(1);
  });

  it('treats any other answer as denied', async () => {
    // Arrange
    const ctor = promptAnswering(
      faker.helpers.arrayElement(['denied', 'default', undefined, 1]),
    );

    // Act
    const access = await requestMotionAccess(ctor);

    // Assert
    expect(access).toBe('denied');
  });

  it('treats a rejected prompt as denied', async () => {
    // Arrange
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const ctor = {
      requestPermission: vi.fn(async () => {
        throw new Error(faker.lorem.sentence());
      }),
    };

    // Act
    const access = await requestMotionAccess(ctor);

    // Assert
    expect(access).toBe('denied');
  });
});

describe('isMotionAllowed', () => {
  it('allows motion only when granted or not needed', () => {
    // Arrange
    const all: MotionAccess[] = [
      'granted',
      'denied',
      'not-needed',
      'unsupported',
    ];

    // Act
    const allowed = all.filter(isMotionAllowed);

    // Assert
    expect(allowed).toEqual(['granted', 'not-needed']);
  });
});
