'use client';

import { useEffect, useMemo } from 'react';
import {
  CylinderGeometry,
  FrontSide,
  MeshStandardNodeMaterial,
} from 'three/webgpu';
import { DEFAULT_PLAQUE_TEXT } from '@/lib/globe/config';
import { plaqueFrustum } from '@/lib/globe/plaque';
import { createPlaqueTexture } from './plaqueTexture';

// Brushed gold: metallic, but without an environment map a fully metal
// surface would turn black at night, so it keeps some diffuse.
const GOLD_METALNESS = 0.5;
const GOLD_ROUGHNESS = 0.4;
// Around the axis, across the plaque's width.
const PLAQUE_SEGMENTS = 24;

const createPlaqueGeometry = (): CylinderGeometry => {
  const f = plaqueFrustum();
  const geometry = new CylinderGeometry(
    f.radiusTop,
    f.radiusBottom,
    f.height,
    PLAQUE_SEGMENTS,
    1,
    true,
    -f.thetaLength / 2,
    f.thetaLength,
  );
  return geometry.translate(0, f.centerY, 0);
};

const createGoldMaterial = (text: string): MeshStandardNodeMaterial =>
  new MeshStandardNodeMaterial({
    map: createPlaqueTexture(text),
    metalness: GOLD_METALNESS,
    roughness: GOLD_ROUGHNESS,
    side: FrontSide,
  });

interface PlaqueProps {
  text?: string;
}

// A gold nameplate curved along the front of the base.
export const Plaque = ({ text = DEFAULT_PLAQUE_TEXT }: PlaqueProps) => {
  const geometry = useMemo(() => createPlaqueGeometry(), []);
  const material = useMemo(() => createGoldMaterial(text), [text]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(
    () => () => {
      material.map?.dispose();
      material.dispose();
    },
    [material],
  );

  return <mesh geometry={geometry} material={material} />;
};
