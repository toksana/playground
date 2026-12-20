'use client';

import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ShakeState } from '@/lib/input/shakeImpulse';
import { usePageVisible } from '@/lib/usePageVisible';
import { playChime } from './chime';
import { createRustle } from './rustle';
import type { RustleVoice } from './rustle';
import { audioOut, setSuspended } from './sfx';
import { CHIME_GATE_AT_REST, rustleLevel, stepChime } from './sfxParams';

// Every sound of the globe follows the shake, frame by frame,
// from refs: nothing here re-renders. Silent until the Shake button has
// unlocked audio. Inside <Canvas> only.

const useSuspendWhenHidden = (): void => {
  const isVisible = usePageVisible();
  useEffect(() => setSuspended(!isVisible), [isVisible]);
};

const useRustleSound = (shake: RefObject<ShakeState>): void => {
  const voice = useRef<RustleVoice | null>(null);
  useFrame(() => {
    const out = audioOut();
    if (out === null) return;
    voice.current ??= createRustle(out);
    voice.current.set(rustleLevel(shake.current.energy));
  });
  useEffect(
    () => () => {
      voice.current?.stop();
      voice.current = null;
    },
    [],
  );
};

const useChimeSound = (shake: RefObject<ShakeState>): void => {
  const gate = useRef(CHIME_GATE_AT_REST);
  const previousEnergy = useRef(0);
  useFrame((_, delta) => {
    const { energy } = shake.current;
    const step = stepChime(
      gate.current,
      previousEnergy.current,
      energy,
      delta,
      Math.random(),
    );
    gate.current = step.gate;
    previousEnergy.current = energy;
    const out = audioOut();
    if (step.strike !== null && out !== null) playChime(out, step.strike);
  });
};

export const useShakeSound = (shake: RefObject<ShakeState>): void => {
  useSuspendWhenHidden();
  useRustleSound(shake);
  useChimeSound(shake);
};
