'use client';

import '@/lib/three/webgpuElements';
import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PCFShadowMap } from 'three/webgpu';
import { maxDprFor, QUALITY_PRESETS } from '@/lib/quality/presets';
import type { QualityLevel } from '@/lib/quality/presets';
import { createRenderer } from '@/lib/three/createRenderer';
import { NIGHT_SKY } from '@/lib/theme';
import { usePageVisible } from '@/lib/usePageVisible';
import { selectCanDowngrade, useGlobeStore } from '@/store/useGlobeStore';
import { CameraFraming } from './scene/CameraFraming';
import { FrameBudgetMonitor } from './scene/FrameBudgetMonitor';
import { SnowGlobeScene } from './scene/SnowGlobeScene';

const MIN_DPR = 1;
// The position is only a start: CameraFraming moves it to fit the screen.
const CAMERA = { fov: 35, position: [0, 0.4, 4.5] as const };
// R3F maps boolean `shadows` to PCFSoftShadowMap, which WebGPURenderer
// rejects with a warning; an object is assigned as is.
const SHADOWS = { enabled: false, type: PCFShadowMap };

interface GlobeCanvasProps {
  quality: QualityLevel;
}

export const GlobeCanvas = ({ quality }: GlobeCanvasProps) => {
  const isCoarsePointer = useGlobeStore((s) => s.isCoarsePointer);
  const setBackend = useGlobeStore((s) => s.setBackend);
  const canDowngrade = useGlobeStore(selectCanDowngrade);
  // Hidden tabs already get no frames; switching frameloop restarts R3F's
  // clock, so the first delta after return is small. It also zeroes
  // clock.elapsedTime: shader time must accumulate delta, not read it.
  const isVisible = usePageVisible();
  // R3F creates the renderer once: the backend is fixed by the first preset.
  const [gl] = useState(() =>
    createRenderer(QUALITY_PRESETS[quality].forceWebGL, setBackend),
  );
  const preset = QUALITY_PRESETS[quality];
  const maxDpr = maxDprFor(preset, isCoarsePointer);

  return (
    <Canvas
      gl={gl}
      dpr={[MIN_DPR, maxDpr]}
      frameloop={isVisible ? 'always' : 'never'}
      camera={CAMERA}
      shadows={SHADOWS}
      style={{ touchAction: 'none' }}
    >
      <color attach="background" args={[NIGHT_SKY]} />
      <CameraFraming />
      {canDowngrade && <FrameBudgetMonitor />}
      <SnowGlobeScene
        particleCount={preset.particleCount}
        heightmapSize={preset.heightmapSize}
      />
    </Canvas>
  );
};
