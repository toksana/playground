import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three/webgpu';
import { calmConfig } from '@/lib/fireworks/calm';
import type { FireworkSimulation } from '@/lib/fireworks/fireworkCompute';
import { syncUniforms } from '@/lib/fireworks/fireworkUniforms';
import {
  advanceClock,
  IDLE_CLOCK,
  startClock,
} from '@/lib/fireworks/salvoClock';
import { tuning } from '@/lib/fireworks/tuning';
import { asWebGPURenderer } from '@/lib/three/asWebGPURenderer';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { useSkyStore } from '@/store/useSkyStore';
import { aimSalvo, applyTick, placeRocket } from './salvoFrame';

// Runs the latest salvo from the store: starts it when its id changes, then
// advances its clock each frame. Nothing here goes through React state.
export const useSalvo = (
  simulation: FireworkSimulation,
  rocket: RefObject<Mesh | null>,
): void => {
  const clock = useRef(IDLE_CLOCK);
  const isCalm = useReducedMotion();

  // New buffers (first mount or a quality step down) replay a salvo that
  // is still in the air, or was launched before the renderer was ready;
  // a finished one stays finished.
  useEffect(() => {
    const { salvo } = useSkyStore.getState();
    clock.current =
      salvo.stage === 'idle' ? { ...IDLE_CLOCK, id: salvo.id } : IDLE_CLOCK;
  }, [simulation]);

  useFrame(({ gl, viewport }, delta) => {
    const config = isCalm ? calmConfig(tuning) : tuning;
    const salvo = useSkyStore.getState().salvo;
    if (salvo.id !== clock.current.id) {
      aimSalvo(simulation, salvo.strokes, viewport, config);
      clock.current = startClock(salvo.id);
    }
    syncUniforms(simulation.uniforms, config, simulation.count);
    const tick = advanceClock(clock.current, delta, config);
    clock.current = tick.clock;
    applyTick(tick, simulation, asWebGPURenderer(gl), viewport, isCalm);
    placeRocket(rocket.current, tick.clock, viewport, config);
  });
};
