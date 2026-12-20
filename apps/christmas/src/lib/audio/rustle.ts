import { RUSTLE_MIN_CUTOFF_HZ, RUSTLE_SMOOTHING_SECONDS } from './config';
import type { AudioOut } from './sfx';
import type { RustleLevel } from './sfxParams';
import { noiseBuffer } from './voice';

// Looping noise through a lowpass: the snow swirling against the glass.
// It runs from creation on; only its level moves.
export interface RustleVoice {
  set: (level: RustleLevel) => void;
  stop: () => void;
}

const glide = (param: AudioParam, value: number, now: number): void => {
  param.setTargetAtTime(value, now, RUSTLE_SMOOTHING_SECONDS);
};

export const createRustle = ({ context, output }: AudioOut): RustleVoice => {
  const source = context.createBufferSource();
  source.buffer = noiseBuffer(context);
  source.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = RUSTLE_MIN_CUTOFF_HZ;
  const gain = context.createGain();
  gain.gain.value = 0;
  source.connect(filter).connect(gain).connect(output);
  source.start();

  // Called every frame: skip the automation while the level holds still
  // (all the time the globe is calm).
  let last: RustleLevel = { gain: 0, cutoffHz: RUSTLE_MIN_CUTOFF_HZ };
  const set = (level: RustleLevel): void => {
    if (level.gain === last.gain && level.cutoffHz === last.cutoffHz) return;
    last = level;
    glide(gain.gain, level.gain, context.currentTime);
    glide(filter.frequency, level.cutoffHz, context.currentTime);
  };
  const stop = (): void => {
    source.stop();
    [source, filter, gain].forEach((node) => node.disconnect());
  };
  return { set, stop };
};
