'use client';

import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { tuning } from '@/lib/fireworks/tuning';
import { asWebGPURenderer } from '@/lib/three/asWebGPURenderer';
import { createBloomPipeline } from '@/lib/three/bloomPipeline';

// A positive priority turns R3F's own render off and runs after the
// simulation step.
const RENDER_PRIORITY = 1;

interface BloomProps {
  // Resolution of the glow as a share of the screen's.
  scale: number;
}

export const Bloom = ({ scale }: BloomProps) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const pipeline = useMemo(
    () => createBloomPipeline(asWebGPURenderer(gl), scene, camera, scale),
    [gl, scene, camera, scale],
  );

  useEffect(() => () => pipeline.dispose(), [pipeline]);

  useFrame(() => {
    pipeline.sync(tuning);
    pipeline.render();
  }, RENDER_PRIORITY);

  return null;
};
