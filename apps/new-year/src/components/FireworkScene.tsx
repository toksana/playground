'use client';

import '@/lib/three/webgpuElements';
import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PCFShadowMap } from 'three/webgpu';
import { CAMERA_DISTANCE, CAMERA_FOV } from '@/lib/fireworks/config';
import { maxDprFor, QUALITY_PRESETS } from '@/lib/quality/presets';
import type { QualityLevel } from '@/lib/quality/presets';
import { createRenderer } from '@/lib/three/createRenderer';
import { NIGHT_SKY } from '@/lib/theme';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { usePageVisible } from '@/lib/usePageVisible';
import { selectCanDowngrade, useSkyStore } from '@/store/useSkyStore';
import { Bloom } from './scene/Bloom';
import { CameraDrift } from './scene/CameraDrift';
import { Firework } from './scene/Firework';
import { FrameBudgetMonitor } from './scene/FrameBudgetMonitor';

const MIN_DPR = 1;
const CAMERA = { fov: CAMERA_FOV, position: [0, 0, CAMERA_DISTANCE] as const };
// R3F's default maps to PCFSoftShadowMap, which WebGPURenderer rejects with
// a warning; an object is assigned as is.
const SHADOWS = { enabled: false, type: PCFShadowMap };

interface FireworkSceneProps {
  quality: QualityLevel;
}

export const FireworkScene = ({ quality }: FireworkSceneProps) => {
  const isCoarsePointer = useSkyStore((s) => s.isCoarsePointer);
  const setBackend = useSkyStore((s) => s.setBackend);
  const canDowngrade = useSkyStore(selectCanDowngrade);
  // Hidden tabs get no frames, and the clock clamps the first step back.
  const isVisible = usePageVisible();
  // R3F creates the renderer once: the backend is fixed by the first preset.
  const [gl] = useState(() =>
    createRenderer(QUALITY_PRESETS[quality].forceWebGL, setBackend),
  );
  const preset = QUALITY_PRESETS[quality];
  const isCalm = useReducedMotion();

  return (
    <Canvas
      gl={gl}
      dpr={[MIN_DPR, maxDprFor(preset, isCoarsePointer)]}
      frameloop={isVisible ? 'always' : 'never'}
      camera={CAMERA}
      shadows={SHADOWS}
      className="pointer-events-none"
    >
      <color attach="background" args={[NIGHT_SKY]} />
      {canDowngrade && <FrameBudgetMonitor />}
      {!isCalm && <CameraDrift />}
      <Firework count={preset.particleCount} />
      <Bloom scale={preset.bloomScale} />
    </Canvas>
  );
};
