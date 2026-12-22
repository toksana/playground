// Counts frames over fixed windows; a window closes on the first frame at or
// after `windowMs` and reports frames per second for it.

export const FPS_WINDOW_MS = 500;

// rAF stops while the tab is hidden; a gap this long is a pause, not a slow
// frame, so the window restarts instead of reporting a near-zero fps.
export const MAX_FRAME_GAP_MS = 1000;

const MS_PER_SECOND = 1000;

export interface FpsCounter {
  // Frame timestamp in ms (rAF time); returns fps when a window closes.
  record: (nowMs: number) => number | null;
}

export const createFpsCounter = (
  windowMs: number = FPS_WINDOW_MS,
): FpsCounter => {
  let windowStart: number | null = null;
  let lastFrame: number | null = null;
  let frames = 0;

  const record = (nowMs: number): number | null => {
    const isPause = lastFrame !== null && nowMs - lastFrame > MAX_FRAME_GAP_MS;
    lastFrame = nowMs;
    if (windowStart === null || isPause) {
      windowStart = nowMs;
      frames = 0;
      return null;
    }
    frames += 1;
    const elapsed = nowMs - windowStart;
    if (elapsed < windowMs) return null;
    const fps = (frames * MS_PER_SECOND) / elapsed;
    windowStart = nowMs;
    frames = 0;
    return fps;
  };

  return { record };
};
