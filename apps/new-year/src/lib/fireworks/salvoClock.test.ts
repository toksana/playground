import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { FIREWORK_CONFIG, MAX_STEP_SECONDS } from './config';
import { advanceClock, IDLE_CLOCK, startClock } from './salvoClock';
import type { ClockEvent, SalvoClock } from './salvoClock';
import { salvoEnd } from './timeline';

const d = FIREWORK_CONFIG;

interface Run {
  clock: SalvoClock;
  steps: number[];
  events: ClockEvent[];
}

const runFrames = (frames: readonly number[]): Run =>
  frames.reduce<Run>(
    (run, delta) => {
      const tick = advanceClock(run.clock, delta, d);
      return {
        clock: tick.clock,
        steps: [...run.steps, tick.step],
        events: [...run.events, ...tick.events],
      };
    },
    {
      clock: startClock(faker.number.int({ min: 1, max: 99 })),
      steps: [],
      events: [],
    },
  );

// Random frame times, some of them long stalls, enough to finish a salvo.
const makeFrames = (): number[] =>
  Array.from({ length: 2000 }, () =>
    faker.helpers.weightedArrayElement([
      { weight: 9, value: faker.number.float({ min: 1 / 240, max: 1 / 30 }) },
      { weight: 1, value: faker.number.float({ min: 0.1, max: 5 }) },
    ]),
  );

describe('advanceClock', () => {
  it('fires burst, fading and done once each, in that order', () => {
    const run = runFrames(makeFrames());

    expect(run.events).toEqual(['burst', 'fading', 'done']);
    expect(run.clock.isDone).toBe(true);
  });

  it('never steps further than MAX_STEP_SECONDS, even after a stall', () => {
    const run = runFrames(makeFrames());

    run.steps.forEach((step) => {
      expect(step).toBeGreaterThanOrEqual(0);
      expect(step).toBeLessThanOrEqual(MAX_STEP_SECONDS);
    });
  });

  it('keeps time equal to the sum of the steps until done', () => {
    const frames = Array.from({ length: 30 }, () =>
      faker.number.float({ min: 0, max: 1 / 30 }),
    );

    const run = runFrames(frames);

    const total = run.steps.reduce((sum, step) => sum + step, 0);
    expect(run.clock.t).toBeCloseTo(total);
  });

  it('stops once done and lands within one step of the salvo end', () => {
    const run = runFrames(makeFrames());

    const after = advanceClock(run.clock, 1 / 60, d);

    expect(run.clock.t).toBeGreaterThanOrEqual(salvoEnd(d));
    expect(run.clock.t - salvoEnd(d)).toBeLessThanOrEqual(MAX_STEP_SECONDS);
    expect(after).toEqual({ clock: run.clock, step: 0, events: [] });
  });

  it('ignores negative frame times', () => {
    const clock = startClock(1);

    const tick = advanceClock(clock, -1, d);

    expect(tick.step).toBe(0);
    expect(tick.clock.t).toBe(0);
  });

  it('does nothing before the first launch', () => {
    const tick = advanceClock(IDLE_CLOCK, 1 / 60, d);

    expect(tick).toEqual({ clock: IDLE_CLOCK, step: 0, events: [] });
  });
});
