'use client';

import { useEffect, useMemo } from 'react';
import { SphereGeometry } from 'three/webgpu';
import {
  GLASS_HEIGHT_SEGMENTS,
  GLASS_RADIUS,
  GLASS_THETA_LENGTH,
  GLASS_WIDTH_SEGMENTS,
} from '@/lib/globe/config';
import { createGlassMaterial } from './glassMaterial';

// The sphere from its top down to where it enters the base's collar.
const createDomeGeometry = (): SphereGeometry =>
  new SphereGeometry(
    GLASS_RADIUS,
    GLASS_WIDTH_SEGMENTS,
    GLASS_HEIGHT_SEGMENTS,
    0,
    Math.PI * 2,
    0,
    GLASS_THETA_LENGTH,
  );

// Transparent, so it draws after everything inside it.
export const GlassDome = () => {
  const geometry = useMemo(() => createDomeGeometry(), []);
  const material = useMemo(() => createGlassMaterial(), []);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  return <mesh geometry={geometry} material={material} />;
};
