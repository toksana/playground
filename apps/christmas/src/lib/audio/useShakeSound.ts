'use client';

import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ShakeState } from '@/lib/input/shakeImpulse';
import { usePageVisible } from '@/lib/usePageVisible';
import { createRustle } from './rustle';
import type { RustleVoice } from './rustle';
import { audioOut, setSuspended } from './sfx';
import { rustleLevel } from './sfxParams';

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

export const useShakeSound = (shake: RefObject<ShakeState>): void => {
  useSuspendWhenHidden();
  useRustleSound(shake);
};
