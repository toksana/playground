import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { FIREWORK_CONFIG } from './config';
import {
  ascentProgress,
  burstStart,
  decayStart,
  holdStart,
  phaseAt,
  relaunchAt,
  salvoEnd,
} from './timeline';
import type { PhaseDurations, SalvoPhase } from './timeline';

const RUNS = 50;

const makeDurations = (): PhaseDurations => ({
  ascentSeconds: faker.number.float({ min: 0.1, max: 3 }),
  burstSeconds: faker.number.float({ min: 0.1, max: 3 }),
  holdSeconds: faker.number.float({ min: 0.1, max: 3 }),
  decaySeconds: faker.number.float({ min: 0.1, max: 5 }),
  decayStagger: faker.number.float({ min: 0, max: 1 }),
});

const ORDER: readonly SalvoPhase[] = [
  'ascent',
  'burst',
  'hold',
  'decay',
  'done',
];

describe('phaseAt', () => {
  it('walks the phases in order and never goes back', () => {
    Array.from({ length: RUNS }).forEach(() => {
      const d = makeDurations();
      const end = salvoEnd(d) + 1;
      const times = Array.from({ length: 200 }, (_, i) => (i / 199) * end);

      const order = times.map((t) => ORDER.indexOf(phaseAt(t, d)));

      order.slice(1).forEach((index, i) => {
        expect(index).toBeGreaterThanOrEqual(order[i]);
      });
      expect(phaseAt(0, d)).toBe('ascent');
      expect(phaseAt(end, d)).toBe('done');
    });
  });

  it('switches exactly at each phase start', () => {
    const d = makeDurations();

    const phases = [
      burstStart(d),
      holdStart(d),
      decayStart(d),
      salvoEnd(d),
    ].map((t) => phaseAt(t, d));

    expect(phases).toEqual(['burst', 'hold', 'decay', 'done']);
  });

  it('matches the plan with the default config', () => {
    const d = FIREWORK_CONFIG;

    expect(phaseAt(1.1, d)).toBe('ascent');
    expect(phaseAt(1.3, d)).toBe('burst');
    expect(phaseAt(2.1, d)).toBe('hold');
    expect(phaseAt(3.1, d)).toBe('decay');
    expect(salvoEnd(d)).toBeCloseTo(5.9);
  });
});

describe('relaunchAt', () => {
  it('falls in the middle of the decay, before the salvo ends', () => {
    Array.from({ length: RUNS }).forEach(() => {
      const d = makeDurations();

      const t = relaunchAt(d);

      expect(t).toBeCloseTo(decayStart(d) + d.decaySeconds / 2);
      expect(phaseAt(t, d)).toBe('decay');
      expect(t).toBeLessThan(salvoEnd(d));
    });
  });
});

describe('ascentProgress', () => {
  it('rises from 0 to 1 and stays in [0, 1] outside the ascent', () => {
    const d = makeDurations();

    const before = ascentProgress(-1, d);
    const start = ascentProgress(0, d);
    const top = ascentProgress(d.ascentSeconds, d);
    const after = ascentProgress(d.ascentSeconds * 2, d);

    expect([before, start, top, after]).toEqual([0, 0, 1, 1]);
  });

  it('only climbs, and slows down near the top', () => {
    const d = makeDurations();
    const steps = Array.from({ length: 21 }, (_, i) =>
      ascentProgress((i / 20) * d.ascentSeconds, d),
    );

    const gains = steps.slice(1).map((p, i) => p - steps[i]);

    gains.forEach((gain) => expect(gain).toBeGreaterThan(0));
    gains.slice(1).forEach((gain, i) => expect(gain).toBeLessThan(gains[i]));
  });
});
