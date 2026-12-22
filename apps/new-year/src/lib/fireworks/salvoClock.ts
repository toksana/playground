import { MAX_STEP_SECONDS } from './config';
import { burstStart, relaunchAt, salvoEnd } from './timeline';
import type { PhaseDurations } from './timeline';

export interface SalvoClock {
  // The salvo this clock times (see Salvo.id in the store).
  id: number;
  // Simulated seconds since launch.
  t: number;
  hasBurst: boolean;
  hasFaded: boolean;
  isDone: boolean;
}

// Each event fires once per salvo, on the frame its moment is reached.
export type ClockEvent = 'burst' | 'fading' | 'done';

export interface ClockTick {
  clock: SalvoClock;
  // Seconds simulated this frame: the frame time, clamped.
  step: number;
  events: ClockEvent[];
}

// Before the first launch: nothing to time.
export const IDLE_CLOCK: SalvoClock = {
  id: 0,
  t: 0,
  hasBurst: true,
  hasFaded: true,
  isDone: true,
};

export const startClock = (id: number): SalvoClock => ({
  id,
  t: 0,
  hasBurst: false,
  hasFaded: false,
  isDone: false,
});

export const clampStep = (deltaSeconds: number): number =>
  Math.min(Math.max(deltaSeconds, 0), MAX_STEP_SECONDS);

export const advanceClock = (
  clock: SalvoClock,
  deltaSeconds: number,
  d: PhaseDurations,
): ClockTick => {
  if (clock.isDone) return { clock, step: 0, events: [] };
  const step = clampStep(deltaSeconds);
  const t = clock.t + step;
  const next: SalvoClock = {
    id: clock.id,
    t,
    hasBurst: clock.hasBurst || t >= burstStart(d),
    hasFaded: clock.hasFaded || t >= relaunchAt(d),
    isDone: t >= salvoEnd(d),
  };
  const events: ClockEvent[] = [
    ...(next.hasBurst && !clock.hasBurst ? (['burst'] as const) : []),
    ...(next.hasFaded && !clock.hasFaded ? (['fading'] as const) : []),
    ...(next.isDone ? (['done'] as const) : []),
  ];
  return { clock: next, step, events };
};
