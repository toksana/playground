import { CHIME_ATTACK_SECONDS } from './config';
import type { AudioOut } from './sfx';
import { chimeVoices } from './sfxParams';
import type { ChimeStrike, ChimeVoice } from './sfxParams';
import { applyEnvelope, playOnce } from './voice';

// A knock on the glass: one decaying sine per partial.

const playPartial = (
  { context, output }: AudioOut,
  { frequencyHz, gain, decaySeconds }: ChimeVoice,
): void => {
  if (gain <= 0) return;
  const startTime = context.currentTime;
  const oscillator = context.createOscillator();
  oscillator.frequency.value = frequencyHz;
  const amp = context.createGain();
  const stopTime = applyEnvelope(amp.gain, {
    startTime,
    peak: gain,
    attackSeconds: CHIME_ATTACK_SECONDS,
    decaySeconds,
  });
  oscillator.connect(amp).connect(output);
  playOnce(oscillator, [amp], startTime, stopTime);
};

export const playChime = (out: AudioOut, strike: ChimeStrike): void =>
  chimeVoices(strike).forEach((voice) => playPartial(out, voice));
