import type { SantaState } from '@/lib/santa/santaMachine';
import {
  CHIME_COOLDOWN_SECONDS,
  CHIME_FULL_RISE,
  CHIME_MAX_GAIN,
  CHIME_MIN_RISE,
  CHIME_NOTES_HZ,
  CHIME_PARTIALS,
  CHIME_RISE_HALF_LIFE_SECONDS,
  RUSTLE_CURVE,
  RUSTLE_MAX_CUTOFF_HZ,
  RUSTLE_MAX_GAIN,
  RUSTLE_MIN_CUTOFF_HZ,
  SHAKE_OFF_THUD_GAIN,
  THUD_GAIN,
} from './config';

// Pure mapping from the shake and Santa to what the synth plays.

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

export interface RustleLevel {
  gain: number;
  cutoffHz: number;
}

export const rustleLevel = (energy: number): RustleLevel => {
  const e = clamp01(energy);
  return {
    gain: RUSTLE_MAX_GAIN * e ** RUSTLE_CURVE,
    cutoffHz:
      RUSTLE_MIN_CUTOFF_HZ + (RUSTLE_MAX_CUTOFF_HZ - RUSTLE_MIN_CUTOFF_HZ) * e,
  };
};

// Sums recent energy rises (fading) and holds a cooldown, so one knock
// rings per shake, not one per pointer event.
export interface ChimeGate {
  rise: number;
  cooldownSeconds: number;
}

export const CHIME_GATE_AT_REST: ChimeGate = { rise: 0, cooldownSeconds: 0 };

export interface ChimeStrike {
  gain: number;
  pitchHz: number;
  // In [0, 1]: how loud the upper partials ring.
  brightness: number;
}

export interface ChimeStep {
  gate: ChimeGate;
  strike: ChimeStrike | null;
}

// `random` in [0, 1) picks the note.
export const noteFor = (random: number): number => {
  const index = Math.floor(clamp01(random) * CHIME_NOTES_HZ.length);
  return CHIME_NOTES_HZ[Math.min(index, CHIME_NOTES_HZ.length - 1)];
};

const strikeFor = (rise: number, random: number): ChimeStrike => {
  const strength = clamp01(rise / CHIME_FULL_RISE);
  return {
    gain: CHIME_MAX_GAIN * strength,
    pitchHz: noteFor(random),
    brightness: strength,
  };
};

const fadeGate = (gate: ChimeGate, dt: number, rise: number): ChimeGate => ({
  rise: gate.rise * 0.5 ** (dt / CHIME_RISE_HALF_LIFE_SECONDS) + rise,
  cooldownSeconds: Math.max(0, gate.cooldownSeconds - dt),
});

export const stepChime = (
  gate: ChimeGate,
  previousEnergy: number,
  energy: number,
  deltaSeconds: number,
  random: number,
): ChimeStep => {
  const dt = Math.max(0, deltaSeconds);
  const next = fadeGate(gate, dt, Math.max(0, energy - previousEnergy));
  if (next.cooldownSeconds > 0 || next.rise < CHIME_MIN_RISE) {
    return { gate: next, strike: null };
  }
  return {
    gate: { rise: 0, cooldownSeconds: CHIME_COOLDOWN_SECONDS },
    strike: strikeFor(next.rise, random),
  };
};

export interface ChimeVoice {
  frequencyHz: number;
  gain: number;
  decaySeconds: number;
}

// One sine per partial; the fundamental always rings, the rest scale with
// brightness.
export const chimeVoices = ({
  gain,
  pitchHz,
  brightness,
}: ChimeStrike): ChimeVoice[] =>
  CHIME_PARTIALS.map((partial, index) => ({
    frequencyHz: pitchHz * partial.ratio,
    gain: gain * partial.gain * (index === 0 ? 1 : clamp01(brightness)),
    decaySeconds: partial.decaySeconds,
  }));

// Gain of the thud when Santa has just fallen, a softer one when he
// bursts out of the snow he was buried in, otherwise null.
export const thudGain = (
  previous: SantaState,
  next: SantaState,
): number | null => {
  if (previous !== 'fallen' && next === 'fallen') return THUD_GAIN;
  if (previous === 'buried' && next === 'shakeOff') return SHAKE_OFF_THUD_GAIN;
  return null;
};
