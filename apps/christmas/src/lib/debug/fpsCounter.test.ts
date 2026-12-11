import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { createFpsCounter, MAX_FRAME_GAP_MS } from './fpsCounter';

const MS_PER_SECOND = 1000;

const feedSteady = (fps: number, frames: number, windowMs: number) => {
  const counter = createFpsCounter(windowMs);
  const start = faker.number.float({ min: 0, max: 1e6 });
  return Array.from({ length: frames }, (_, i) =>
    counter.record(start + (i * MS_PER_SECOND) / fps),
  ).filter((fps) => fps !== null);
};

describe('createFpsCounter', () => {
  it('reports R for frames arriving at R fps', () => {
    const fps = faker.number.int({ min: 10, max: 144 });
    const windowMs = faker.number.int({ min: 200, max: 1000 });

    const reports = feedSteady(fps, fps * 5, windowMs);

    expect(reports.length).toBeGreaterThan(0);
    reports.forEach((report) => expect(report).toBeCloseTo(fps, 6));
  });

  it('reports about once per window', () => {
    const fps = faker.number.int({ min: 30, max: 120 });
    const windowMs = faker.number.int({ min: 250, max: 1000 });
    const seconds = faker.number.int({ min: 3, max: 10 });

    const reports = feedSteady(fps, fps * seconds, windowMs);

    const expected = (seconds * MS_PER_SECOND) / windowMs;
    expect(Math.abs(reports.length - expected)).toBeLessThanOrEqual(
      Math.ceil(expected * 0.1) + 1,
    );
  });

  it('restarts the window after a pause instead of reporting it', () => {
    const fps = faker.number.int({ min: 30, max: 120 });
    const windowMs = faker.number.int({ min: 200, max: 1000 });
    const pauseMs = faker.number.int({
      min: MAX_FRAME_GAP_MS + 1,
      max: 60_000,
    });
    const counter = createFpsCounter(windowMs);
    const frameMs = MS_PER_SECOND / fps;
    const framesPerSecond = Array.from({ length: fps }, (_, i) => i * frameMs);
    const resumeAt = (fps - 1) * frameMs + pauseMs;

    framesPerSecond.forEach((t) => counter.record(t));
    const afterPause = Array.from({ length: fps * 2 }, (_, i) =>
      counter.record(resumeAt + i * frameMs),
    ).filter((report) => report !== null);

    expect(afterPause.length).toBeGreaterThan(0);
    afterPause.forEach((report) => expect(report).toBeCloseTo(fps, 6));
  });

  it('stays silent before the first window closes', () => {
    const windowMs = faker.number.int({ min: 200, max: 1000 });
    const counter = createFpsCounter(windowMs);

    const results = [0, windowMs / 3, (2 * windowMs) / 3].map(counter.record);

    expect(results).toEqual([null, null, null]);
  });
});
