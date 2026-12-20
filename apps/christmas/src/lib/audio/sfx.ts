import { MASTER_GAIN, MUTE_RAMP_SECONDS } from './config';

// The one AudioContext of the page and its master output. Created by
// `unlock` inside a user gesture (iOS and Chrome autoplay rules); until
// then every sound is silently skipped.

export interface AudioOut {
  context: AudioContext;
  // Where voices connect: the master gain.
  output: GainNode;
}

let out: AudioOut | null = null;
let isMuted = false;
let isSuspended = false;

const masterLevel = (): number => (isMuted ? 0 : MASTER_GAIN);

const createOut = (): AudioOut | null => {
  if (typeof AudioContext === 'undefined') return null;
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = masterLevel();
  // Overlapping chimes and a thud must not clip.
  const limiter = context.createDynamicsCompressor();
  master.connect(limiter).connect(context.destination);
  return { context, output: master };
};

const runSafely = async (
  action: () => Promise<void>,
  what: string,
): Promise<void> => {
  try {
    await action();
  } catch (error) {
    if (error instanceof Error) console.warn(`Cannot ${what} audio`, error);
  }
};

const syncRunning = (context: AudioContext): void => {
  if (isSuspended && context.state === 'running') {
    void runSafely(() => context.suspend(), 'suspend');
  } else if (!isSuspended && context.state !== 'running') {
    void runSafely(() => context.resume(), 'resume');
  }
};

// Call synchronously inside a tap or click handler.
export const unlock = (): void => {
  out ??= createOut();
  if (out !== null) syncRunning(out.context);
};

// null before `unlock`, or where Web Audio is missing.
export const audioOut = (): AudioOut | null => out;

export const setMuted = (muted: boolean): void => {
  isMuted = muted;
  if (out === null) return;
  const { gain } = out.output;
  gain.setTargetAtTime(
    masterLevel(),
    out.context.currentTime,
    MUTE_RAMP_SECONDS,
  );
};

// Hidden tabs get no frames, so the rustle would hang at its last level:
// the whole context pauses instead.
export const setSuspended = (suspended: boolean): void => {
  isSuspended = suspended;
  if (out !== null) syncRunning(out.context);
};
