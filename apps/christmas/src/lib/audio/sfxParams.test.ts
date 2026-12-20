import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import type { SantaState } from '@/lib/santa/santaMachine';
import {
  CHIME_COOLDOWN_SECONDS,
  CHIME_MAX_GAIN,
  CHIME_MIN_RISE,
  CHIME_NOTES_HZ,
  CHIME_PARTIALS,
  RUSTLE_MAX_CUTOFF_HZ,
  RUSTLE_MAX_GAIN,
  RUSTLE_MIN_CUTOFF_HZ,
  SHAKE_OFF_THUD_GAIN,
  THUD_GAIN,
} from './config';
import {
  CHIME_GATE_AT_REST,
  chimeVoices,
  noteFor,
  rustleLevel,
  stepChime,
  thudGain,
} from './sfxParams';
import type { ChimeGate } from './sfxParams';

const SAMPLES = 200;
const FRAME = 1 / 60;
const SANTA_STATES: SantaState[] = [
  'idle',
  'wobble',
  'fallen',
  'rising',
  'buried',
  'shakeOff',
];

const randomUnit = (): number => faker.number.float({ min: 0, max: 1 });

const sortedUnits = (): number[] =>
  Array.from({ length: SAMPLES }, randomUnit).sort((a, b) => a - b);

// One strike from rest: energy jumps by `rise` in one frame.
const strikeAfterRise = (rise: number) =>
  stepChime(CHIME_GATE_AT_REST, 0, rise, FRAME, randomUnit()).strike;

// Steps the gate `frames` frames at constant energy (no rise).
const idleFrames = (gate: ChimeGate, frames: number): ChimeGate =>
  Array.from({ length: frames }).reduce<ChimeGate>(
    (g) => stepChime(g, 0.5, 0.5, FRAME, randomUnit()).gate,
    gate,
  );

describe('rustleLevel', () => {
  it('keeps gain and cutoff within their bounds for any energy', () => {
    const energies = Array.from({ length: SAMPLES }, () =>
      faker.number.float({ min: -2, max: 3 }),
    );

    const levels = energies.map(rustleLevel);

    levels.forEach(({ gain, cutoffHz }) => {
      expect(gain).toBeGreaterThanOrEqual(0);
      expect(gain).toBeLessThanOrEqual(RUSTLE_MAX_GAIN);
      expect(cutoffHz).toBeGreaterThanOrEqual(RUSTLE_MIN_CUTOFF_HZ);
      expect(cutoffHz).toBeLessThanOrEqual(RUSTLE_MAX_CUTOFF_HZ);
    });
  });

  it('never gets quieter or duller as energy grows', () => {
    const energies = sortedUnits();

    const levels = energies.map(rustleLevel);

    levels.slice(1).forEach((level, i) => {
      expect(level.gain).toBeGreaterThanOrEqual(levels[i].gain);
      expect(level.cutoffHz).toBeGreaterThanOrEqual(levels[i].cutoffHz);
    });
  });

  it('is silent at rest and full at maximum energy', () => {
    const rest = rustleLevel(0);
    const full = rustleLevel(1);

    expect(rest.gain).toBe(0);
    expect(full.gain).toBeCloseTo(RUSTLE_MAX_GAIN);
    expect(full.cutoffHz).toBeCloseTo(RUSTLE_MAX_CUTOFF_HZ);
  });
});

describe('stepChime', () => {
  it('strikes on a rise of at least the threshold', () => {
    const rise = faker.number.float({ min: CHIME_MIN_RISE, max: 1 });

    const strike = strikeAfterRise(rise);
    const atThreshold = strikeAfterRise(CHIME_MIN_RISE);

    expect(strike).not.toBeNull();
    expect(atThreshold).not.toBeNull();
  });

  it('stays silent on a smaller rise', () => {
    const rise = faker.number.float({ min: 0, max: CHIME_MIN_RISE * 0.99 });

    const strike = strikeAfterRise(rise);

    expect(strike).toBeNull();
  });

  it('never strikes while energy only decays', () => {
    // From full energy down to 0 in big random drops, each one bigger
    // than a knock would need if it counted.
    const drops = Array.from({ length: 4 }, () =>
      faker.number.float({ min: CHIME_MIN_RISE, max: 0.25 }),
    );
    const trace = drops.reduce(
      (t, drop) => [...t, Math.max(0, (t.at(-1) ?? 0) - drop)],
      [1],
    );

    const strikes = trace.slice(1).reduce<{ gate: ChimeGate; count: number }>(
      ({ gate, count }, energy, i) => {
        const step = stepChime(gate, trace[i], energy, FRAME, randomUnit());
        return { gate: step.gate, count: count + (step.strike ? 1 : 0) };
      },
      { gate: CHIME_GATE_AT_REST, count: 0 },
    );

    expect(strikes.count).toBe(0);
  });

  it('holds a second strike until the cooldown has passed', () => {
    const first = stepChime(CHIME_GATE_AT_REST, 0, 0.5, FRAME, randomUnit());
    const cooldownFrames = Math.floor(CHIME_COOLDOWN_SECONDS / FRAME) - 1;
    const waited = idleFrames(first.gate, cooldownFrames);

    const early = stepChime(waited, 0, 1, FRAME, randomUnit());
    const late = stepChime(idleFrames(waited, 2), 0, 1, FRAME, randomUnit());

    expect(first.strike).not.toBeNull();
    expect(early.strike).toBeNull();
    expect(late.strike).not.toBeNull();
  });

  it('adds small rises in quick succession up to a knock', () => {
    const step = CHIME_MIN_RISE * 0.6;

    const once = stepChime(CHIME_GATE_AT_REST, 0, step, FRAME, randomUnit());
    const twice = stepChime(once.gate, step, 2 * step, FRAME, randomUnit());

    expect(once.strike).toBeNull();
    expect(twice.strike).not.toBeNull();
  });

  it('rings louder and brighter for a bigger rise, within the max', () => {
    const rises = sortedUnits().map((u) => CHIME_MIN_RISE + u);

    const strikes = rises.map((rise) => strikeAfterRise(rise));

    strikes.forEach((strike, i) => {
      expect(strike?.gain).toBeLessThanOrEqual(CHIME_MAX_GAIN);
      expect(strike?.brightness).toBeLessThanOrEqual(1);
      if (i === 0) return;
      expect(strike?.gain).toBeGreaterThanOrEqual(strikes[i - 1]?.gain ?? 0);
    });
  });

  it('survives zero and negative frame times', () => {
    const gate = { rise: CHIME_MIN_RISE / 2, cooldownSeconds: 0 };

    const steps = [0, -FRAME, -1].map((delta) =>
      stepChime(gate, 0.5, 0.5, delta, randomUnit()),
    );

    steps.forEach(({ gate: next, strike }) => {
      expect(next.rise).toBeCloseTo(gate.rise);
      expect(next.cooldownSeconds).toBe(0);
      expect(strike).toBeNull();
    });
  });
});

describe('noteFor', () => {
  it('always picks one of the pentatonic notes', () => {
    const randoms = [...Array.from({ length: SAMPLES }, randomUnit), 0, 1];

    const notes = randoms.map(noteFor);

    notes.forEach((note) => expect(CHIME_NOTES_HZ).toContain(note));
  });

  it('reaches the highest note', () => {
    const note = noteFor(0.999);

    expect(note).toBe(CHIME_NOTES_HZ.at(-1));
  });
});

describe('chimeVoices', () => {
  it('plays every partial of the struck note', () => {
    const strike = { gain: 0.2, pitchHz: noteFor(randomUnit()), brightness: 1 };

    const voices = chimeVoices(strike);

    expect(voices.map((v) => v.frequencyHz)).toEqual(
      CHIME_PARTIALS.map((p) => strike.pitchHz * p.ratio),
    );
  });

  it('keeps the fundamental and silences upper partials when dull', () => {
    const strike = { gain: 0.2, pitchHz: 1000, brightness: 0 };

    const [fundamental, ...upper] = chimeVoices(strike);

    expect(fundamental.gain).toBeCloseTo(strike.gain * CHIME_PARTIALS[0].gain);
    upper.forEach((voice) => expect(voice.gain).toBe(0));
  });
});

describe('thudGain', () => {
  it('thuds only when Santa has just fallen or burst out of the snow', () => {
    // Arrange
    const pairs = SANTA_STATES.flatMap((previous) =>
      SANTA_STATES.map((next) => ({ previous, next })),
    );

    // Act
    const thuds = pairs.filter(
      ({ previous, next }) => thudGain(previous, next) !== null,
    );

    // Assert
    expect(thuds).toEqual([
      { previous: 'idle', next: 'fallen' },
      { previous: 'wobble', next: 'fallen' },
      { previous: 'rising', next: 'fallen' },
      { previous: 'buried', next: 'fallen' },
      { previous: 'buried', next: 'shakeOff' },
      { previous: 'shakeOff', next: 'fallen' },
    ]);
  });

  it('bursting out is softer than falling', () => {
    // Arrange
    const pairs = [
      ['wobble', 'fallen'],
      ['buried', 'shakeOff'],
    ] as const;

    // Act
    const [fall, burst] = pairs.map(([a, b]) => thudGain(a, b));

    // Assert
    expect(fall).toBe(THUD_GAIN);
    expect(burst).toBe(SHAKE_OFF_THUD_GAIN);
    expect(burst ?? Infinity).toBeLessThan(fall ?? 0);
  });
});
