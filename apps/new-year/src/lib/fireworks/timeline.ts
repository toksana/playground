import type { FireworkConfig } from './config';

export type SalvoPhase = 'ascent' | 'burst' | 'hold' | 'decay' | 'done';

export type PhaseDurations = Pick<
  FireworkConfig,
  | 'ascentSeconds'
  | 'burstSeconds'
  | 'holdSeconds'
  | 'decaySeconds'
  | 'decayStagger'
>;

// Seconds since launch at which the burst starts.
export const burstStart = (d: PhaseDurations): number => d.ascentSeconds;

export const holdStart = (d: PhaseDurations): number =>
  burstStart(d) + d.burstSeconds;

// The first sparks start to fall; the last ones follow decayStagger later.
export const decayStart = (d: PhaseDurations): number =>
  holdStart(d) + d.holdSeconds;

// The next launch is allowed half way through the decay.
export const relaunchAt = (d: PhaseDurations): number =>
  decayStart(d) + d.decaySeconds / 2;

// The last spark has faded.
export const salvoEnd = (d: PhaseDurations): number =>
  decayStart(d) + d.decayStagger + d.decaySeconds;

export const phaseAt = (t: number, d: PhaseDurations): SalvoPhase => {
  if (t < burstStart(d)) return 'ascent';
  if (t < holdStart(d)) return 'burst';
  if (t < decayStart(d)) return 'hold';
  if (t < salvoEnd(d)) return 'decay';
  return 'done';
};

// Rocket height share in [0, 1]: fast off the ground, slowing at the top
// like a shell losing speed.
export const ascentProgress = (t: number, d: PhaseDurations): number => {
  const linear = Math.min(Math.max(t / d.ascentSeconds, 0), 1);
  return 1 - (1 - linear) ** 2;
};
