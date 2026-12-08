export interface FrameBudgetConfig {
  // Frames ignored after start or reset: shader compilation, first uploads.
  warmupFrames: number;
  // Frames averaged per verdict; counted in frames, so the window is
  // shorter in time on 120 Hz screens than on 60 Hz ones.
  windowFrames: number;
  // Average frame time above this is over budget.
  budgetMs: number;
  // Frames ignored after an over-budget verdict, so the downgrade can settle.
  cooldownFrames: number;
  // Longer frames count as this long: one GC stall can't fail a window,
  // but a device that is always this slow still reads as over budget.
  stallMs: number;
}

// Below 30 so frame-rate caps (Chrome Energy Saver, iOS Low Power Mode)
// don't read as GPU load and downgrade an idle GPU.
const TARGET_MIN_FPS = 28;

export const FRAME_BUDGET: Readonly<FrameBudgetConfig> = {
  warmupFrames: 60,
  windowFrames: 90,
  budgetMs: 1000 / TARGET_MIN_FPS,
  cooldownFrames: 120,
  stallMs: 250,
};

export type FrameVerdict = 'ok' | 'over';

export interface FrameBudget {
  // Returns a verdict once per full window, null otherwise.
  record: (frameMs: number) => FrameVerdict | null;
  reset: () => void;
}

// Mutable on purpose: record() runs every frame and must not allocate.
export const createFrameBudget = (
  config: FrameBudgetConfig = FRAME_BUDGET,
): FrameBudget => {
  let skip = config.warmupFrames;
  let count = 0;
  let sumMs = 0;

  const reset = (): void => {
    skip = config.warmupFrames;
    count = 0;
    sumMs = 0;
  };

  const record = (frameMs: number): FrameVerdict | null => {
    if (skip > 0) {
      skip -= 1;
      return null;
    }
    if (Number.isNaN(frameMs) || frameMs < 0) return null;
    count += 1;
    sumMs += Math.min(frameMs, config.stallMs);
    if (count < config.windowFrames) return null;

    const verdict: FrameVerdict =
      sumMs / count > config.budgetMs ? 'over' : 'ok';
    count = 0;
    sumMs = 0;
    if (verdict === 'over') skip = config.cooldownFrames;
    return verdict;
  };

  return { record, reset };
};
