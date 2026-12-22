import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { createFrameBudget, FRAME_BUDGET } from './frameBudget';
import type {
  FrameBudget,
  FrameBudgetConfig,
  FrameVerdict,
} from './frameBudget';

const makeConfig = (
  overrides: Partial<FrameBudgetConfig> = {},
): FrameBudgetConfig => ({
  warmupFrames: faker.number.int({ min: 0, max: 30 }),
  windowFrames: faker.number.int({ min: 1, max: 60 }),
  budgetMs: faker.number.float({ min: 10, max: 40 }),
  cooldownFrames: faker.number.int({ min: 0, max: 60 }),
  stallMs: 250,
  ...overrides,
});

const feed = (
  budget: FrameBudget,
  frames: number,
  frameMs: number,
): (FrameVerdict | null)[] =>
  Array.from({ length: frames }, () => budget.record(frameMs));

const verdictsOf = (results: (FrameVerdict | null)[]): FrameVerdict[] =>
  results.filter((verdict) => verdict !== null);

describe('createFrameBudget', () => {
  it('stays silent during warmup, then gives one verdict per window', () => {
    const config = makeConfig();
    const windows = faker.number.int({ min: 1, max: 5 });
    const budget = createFrameBudget(config);

    const results = feed(
      budget,
      config.warmupFrames + windows * config.windowFrames,
      config.budgetMs / 2,
    );

    expect(results.slice(0, config.warmupFrames)).toEqual(
      Array(config.warmupFrames).fill(null),
    );
    expect(verdictsOf(results)).toEqual(Array(windows).fill('ok'));
  });

  it('reports over budget when the window average exceeds the budget', () => {
    const config = makeConfig();
    const budget = createFrameBudget(config);

    const results = feed(
      budget,
      config.warmupFrames + config.windowFrames,
      config.budgetMs + 1,
    );

    expect(results.at(-1)).toBe('over');
  });

  it('judges the average, not single slow frames', () => {
    const config = makeConfig({ warmupFrames: 0, windowFrames: 4 });
    const budget = createFrameBudget(config);

    const results = [
      config.budgetMs * 2.5,
      config.budgetMs * 0.5,
      config.budgetMs * 0.5,
      config.budgetMs * 0.4,
    ].map(budget.record);

    expect(results).toEqual([null, null, null, 'ok']);
  });

  it('ignores invalid frame times', () => {
    const config = makeConfig({ warmupFrames: 0, windowFrames: 1 });
    const budget = createFrameBudget(config);

    const results = [-1, Number.NaN].map(budget.record);

    expect(results).toEqual([null, null]);
  });

  it('does not fail a fast window because of one stall', () => {
    const config = makeConfig({
      warmupFrames: 0,
      windowFrames: 90,
      budgetMs: 1000 / 28,
    });
    const budget = createFrameBudget(config);
    const stall = faker.number.float({ min: 1_000, max: 60_000 });

    const results = [stall, ...Array(89).fill(1000 / 60)].map(budget.record);

    expect(verdictsOf(results)).toEqual(['ok']);
  });

  it('reports over budget for a device that is always slower than a stall', () => {
    const config = makeConfig({ warmupFrames: 0 });
    const budget = createFrameBudget(config);
    const slowFrameMs = faker.number.float({ min: 251, max: 2_000 });

    const results = feed(budget, config.windowFrames, slowFrameMs);

    expect(verdictsOf(results)).toEqual(['over']);
  });

  it('waits out the cooldown after an over-budget verdict', () => {
    const config = makeConfig({ warmupFrames: 0 });
    const budget = createFrameBudget(config);

    const results = feed(
      budget,
      config.windowFrames * 2 + config.cooldownFrames,
      config.budgetMs * 2,
    );

    const firstOver = results.indexOf('over');
    const secondOver = results.indexOf('over', firstOver + 1);
    expect(secondOver - firstOver).toBe(
      config.cooldownFrames + config.windowFrames,
    );
  });

  it('restarts warmup and drops partial samples on reset', () => {
    const config = makeConfig({ windowFrames: 10 });
    const budget = createFrameBudget(config);
    feed(budget, config.warmupFrames + 5, config.budgetMs * 3);

    budget.reset();
    const results = feed(
      budget,
      config.warmupFrames + config.windowFrames,
      config.budgetMs / 2,
    );

    expect(verdictsOf(results)).toEqual(['ok']);
    expect(results.at(-1)).toBe('ok');
  });

  it('keeps the default budget above a 30 fps frame-rate cap', () => {
    const budget = createFrameBudget();
    const cappedFrameMs = 1000 / 30;

    const results = feed(
      budget,
      FRAME_BUDGET.warmupFrames + FRAME_BUDGET.windowFrames,
      cappedFrameMs,
    );

    expect(verdictsOf(results)).toEqual(['ok']);
  });
});
