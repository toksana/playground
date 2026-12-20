import {
  THUD_ATTACK_SECONDS,
  THUD_DECAY_SECONDS,
  THUD_END_HZ,
  THUD_NOISE_CUTOFF_HZ,
  THUD_NOISE_GAIN,
  THUD_NOISE_SECONDS,
  THUD_START_HZ,
  THUD_SWEEP_SECONDS,
} from './config';
import type { AudioOut } from './sfx';
import { applyEnvelope, noiseBuffer, playOnce } from './voice';

// Santa landing in the snow: a low sine falling in pitch under a short,
// muffled crunch of noise.

const playBody = ({ context, output }: AudioOut, gain: number): void => {
  const startTime = context.currentTime;
  const oscillator = context.createOscillator();
  oscillator.frequency.setValueAtTime(THUD_START_HZ, startTime);
  oscillator.frequency.exponentialRampToValueAtTime(
    THUD_END_HZ,
    startTime + THUD_SWEEP_SECONDS,
  );
  const amp = context.createGain();
  const stopTime = applyEnvelope(amp.gain, {
    startTime,
    peak: gain,
    attackSeconds: THUD_ATTACK_SECONDS,
    decaySeconds: THUD_DECAY_SECONDS,
  });
  oscillator.connect(amp).connect(output);
  playOnce(oscillator, [amp], startTime, stopTime);
};

const playCrunch = ({ context, output }: AudioOut, gain: number): void => {
  const startTime = context.currentTime;
  const source = context.createBufferSource();
  source.buffer = noiseBuffer(context);
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = THUD_NOISE_CUTOFF_HZ;
  const amp = context.createGain();
  const stopTime = applyEnvelope(amp.gain, {
    startTime,
    peak: gain * THUD_NOISE_GAIN,
    attackSeconds: THUD_ATTACK_SECONDS,
    decaySeconds: THUD_NOISE_SECONDS,
  });
  source.connect(filter).connect(amp).connect(output);
  playOnce(source, [filter, amp], startTime, stopTime);
};

export const playThud = (out: AudioOut, gain: number): void => {
  playBody(out, gain);
  playCrunch(out, gain);
};
