import { FAKE_DRIFT_DROP_PER_SECOND, FAKE_DRIFT_FILL_SECONDS } from './config';

export interface FakeDriftRates {
  // Calm seconds to grow from 0 to 1.
  fillSeconds: number;
  // Level lost per second while above what the shake allows.
  dropPerSecond: number;
}

const DEFAULT_RATES: FakeDriftRates = {
  fillSeconds: FAKE_DRIFT_FILL_SECONDS,
  dropPerSecond: FAKE_DRIFT_DROP_PER_SECOND,
};

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

// Fake drift level in [0, 1]: shake energy e allows at most 1 - e of it.
// Below that the snow piles up slowly; above it the shake drains it fast.
export const stepFakeDrift = (
  level: number,
  energy: number,
  deltaSeconds: number,
  { fillSeconds, dropPerSecond }: FakeDriftRates = DEFAULT_RATES,
): number => {
  const allowed = 1 - clamp01(energy);
  const current = clamp01(level);
  return current < allowed
    ? Math.min(allowed, current + deltaSeconds / fillSeconds)
    : Math.max(allowed, current - deltaSeconds * dropPerSecond);
};
