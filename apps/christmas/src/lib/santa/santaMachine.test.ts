import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import {
  BURY_CALM_SECONDS,
  FALL_ANGLE,
  GET_UP_CALM_SECONDS,
  SETTLED_ANGLE,
  SHAKE_OFF_SECONDS,
  WOBBLE_ANGLE,
} from './config';
import { nextSantaState, stepCalm } from './santaMachine';
import type { SantaInput, SantaState } from './santaMachine';

const SAMPLES = 200;

const randomInput = (overrides: Partial<SantaInput> = {}): SantaInput => ({
  tilt: faker.number.float({ min: 0, max: 1.6 }),
  tiltRate: faker.number.float({ min: -5, max: 5 }),
  energy: faker.number.float({ min: 0, max: 1 }),
  calmSeconds: faker.number.float({ min: 0, max: 5 }),
  stateSeconds: faker.number.float({ min: 0, max: 5 }),
  ...overrides,
});

const inputs = (overrides: () => Partial<SantaInput>): SantaInput[] =>
  Array.from({ length: SAMPLES }, () => randomInput(overrides()));

describe('nextSantaState', () => {
  it('stays idle while the tilt is below WOBBLE_ANGLE', () => {
    // Arrange
    const cases = inputs(() => ({
      tilt: faker.number.float({ min: 0, max: WOBBLE_ANGLE }),
    }));

    // Act
    const states = cases.map((input) => nextSantaState('idle', input));

    // Assert
    expect(states.filter((s) => s !== 'idle')).toEqual([]);
  });

  it('starts wobbling past WOBBLE_ANGLE', () => {
    // Arrange
    const input = randomInput({
      tilt: faker.number.float({ min: WOBBLE_ANGLE + 0.001, max: FALL_ANGLE }),
    });

    // Act
    const state = nextSantaState('idle', input);

    // Assert
    expect(state).toBe('wobble');
  });

  it('falls from any upright state when tilting past FALL_ANGLE', () => {
    // Arrange
    const cases = inputs(() => ({
      tilt: faker.number.float({ min: FALL_ANGLE + 0.001, max: 1.6 }),
      tiltRate: faker.number.float({ min: 0.001, max: 5 }),
    }));

    // Act
    const states = cases.flatMap((input) =>
      (['idle', 'wobble', 'rising'] as const).map((s) =>
        nextSantaState(s, input),
      ),
    );

    // Assert
    expect(states.filter((s) => s !== 'fallen')).toEqual([]);
  });

  it('never falls below FALL_ANGLE or while swinging back up', () => {
    // Arrange
    const below = inputs(() => ({
      tilt: faker.number.float({ min: 0, max: FALL_ANGLE }),
    }));
    const swingingUp = inputs(() => ({
      tiltRate: faker.number.float({ min: -5, max: 0 }),
    }));

    // Act
    const states = [...below, ...swingingUp].flatMap((input) =>
      (['idle', 'wobble', 'rising'] as const).map((s) =>
        nextSantaState(s, input),
      ),
    );

    // Assert
    expect(states).not.toContain('fallen');
  });

  it('stays fallen until GET_UP_CALM_SECONDS of calm, whatever the tilt', () => {
    // Arrange
    const cases = inputs(() => ({
      calmSeconds: faker.number.float({
        min: 0,
        max: GET_UP_CALM_SECONDS - 0.001,
      }),
    }));

    // Act
    const states = cases.map((input) => nextSantaState('fallen', input));

    // Assert
    expect(states.filter((s) => s !== 'fallen')).toEqual([]);
  });

  it('starts rising at exactly GET_UP_CALM_SECONDS', () => {
    // Arrange
    const input = randomInput({ calmSeconds: GET_UP_CALM_SECONDS });

    // Act
    const state = nextSantaState('fallen', input);

    // Assert
    expect(state).toBe('rising');
  });

  it('keeps rising until nearly upright, then wobbles', () => {
    // Arrange
    const swingingUp = { tiltRate: faker.number.float({ min: -5, max: 0 }) };
    const high = randomInput({
      ...swingingUp,
      tilt: faker.number.float({ min: WOBBLE_ANGLE + 0.001, max: 1.6 }),
    });
    const low = randomInput({
      ...swingingUp,
      tilt: faker.number.float({ min: 0, max: WOBBLE_ANGLE - 0.001 }),
    });

    // Act
    const states = [high, low].map((input) => nextSantaState('rising', input));

    // Assert
    expect(states).toEqual(['rising', 'wobble']);
  });

  it('gets buried at exactly BURY_CALM_SECONDS of calm, and only from idle', () => {
    // Arrange
    const calm = randomInput({
      tilt: faker.number.float({ min: 0, max: WOBBLE_ANGLE }),
      tiltRate: 0,
      energy: 0,
      calmSeconds: BURY_CALM_SECONDS,
    });
    const notYet = { ...calm, calmSeconds: BURY_CALM_SECONDS - 0.001 };
    const others: SantaState[] = ['wobble', 'fallen', 'rising'];

    // Act
    const buried = nextSantaState('idle', calm);
    const early = nextSantaState('idle', notYet);
    const fromOthers = others.map((s) => nextSantaState(s, calm));

    // Assert
    expect(buried).toBe('buried');
    expect(early).toBe('idle');
    expect(fromOthers).not.toContain('buried');
  });

  it('stays buried while calm and shakes it off at any energy', () => {
    // Arrange
    const calm = inputs(() => ({ energy: 0 }));
    const shaken = inputs(() => ({
      energy: faker.number.float({ min: 0.0001, max: 1 }),
    }));

    // Act
    const whileCalm = calm.map((input) => nextSantaState('buried', input));
    const whenShaken = shaken.map((input) => nextSantaState('buried', input));

    // Assert
    expect(whileCalm.filter((s) => s !== 'buried')).toEqual([]);
    expect(whenShaken.filter((s) => s !== 'shakeOff')).toEqual([]);
  });

  it('never falls while buried or shaking it off', () => {
    // Arrange
    const toppling = inputs(() => ({
      tilt: faker.number.float({ min: FALL_ANGLE + 0.001, max: 1.6 }),
      tiltRate: faker.number.float({ min: 0.001, max: 5 }),
    }));

    // Act
    const states = toppling.flatMap((input) =>
      (['buried', 'shakeOff'] as const).map((s) => nextSantaState(s, input)),
    );

    // Assert
    expect(states).not.toContain('fallen');
  });

  it('shakes off for SHAKE_OFF_SECONDS, then wobbles', () => {
    // Arrange
    const during = inputs(() => ({
      stateSeconds: faker.number.float({
        min: 0,
        max: SHAKE_OFF_SECONDS - 0.001,
      }),
    }));
    const after = inputs(() => ({
      stateSeconds: faker.number.float({
        min: SHAKE_OFF_SECONDS,
        max: SHAKE_OFF_SECONDS * 3,
      }),
    }));

    // Act
    const duringStates = during.map((i) => nextSantaState('shakeOff', i));
    const afterStates = after.map((i) => nextSantaState('shakeOff', i));

    // Assert
    expect(duringStates.filter((s) => s !== 'shakeOff')).toEqual([]);
    expect(afterStates.filter((s) => s !== 'wobble')).toEqual([]);
  });

  it('settles from a wobble only when still and calm', () => {
    // Arrange
    const still = { tilt: SETTLED_ANGLE / 2, tiltRate: 0 };
    const calm = randomInput({ ...still, energy: 0 });
    const shaken = randomInput({
      ...still,
      energy: faker.number.float({ min: 0.001, max: 1 }),
    });
    const rocking = randomInput({ tilt: WOBBLE_ANGLE, energy: 0 });

    // Act
    const states = [calm, shaken, rocking].map((input) =>
      nextSantaState('wobble', input),
    );

    // Assert
    expect(states).toEqual(['idle', 'wobble', 'wobble']);
  });
});

describe('stepCalm', () => {
  it('resets to 0 at any energy', () => {
    // Arrange
    const cases = Array.from({ length: SAMPLES }, () => ({
      calm: faker.number.float({ min: 0, max: 10 }),
      energy: faker.number.float({ min: 0.0001, max: 1 }),
      dt: faker.number.float({ min: 0, max: 1 }),
    }));

    // Act
    const results = cases.map(({ calm, energy, dt }) =>
      stepCalm(calm, energy, dt),
    );

    // Assert
    expect(results.filter((r) => r !== 0)).toEqual([]);
  });

  it('adds the frame time while calm and never goes back', () => {
    // Arrange
    const calm = faker.number.float({ min: 0, max: 10 });
    const dt = faker.number.float({ min: 0, max: 0.1 });

    // Act
    const next = stepCalm(calm, 0, dt);
    const afterNegative = stepCalm(calm, 0, -dt);

    // Assert
    expect(next).toBeCloseTo(calm + dt);
    expect(afterNegative).toBe(calm);
  });
});
