'use client';

import { useEffect, useMemo } from 'react';
import { LatheGeometry, MeshStandardNodeMaterial, Vector2 } from 'three/webgpu';
import { BASE_PROFILE } from '@/lib/globe/baseProfile';
import { BASE_LATHE_SEGMENTS } from '@/lib/globe/config';
import { Plaque } from './Plaque';

// Dark lacquered wood: deep brown, glossy enough to catch the moon.
const LACQUER_COLOR = '#4a2414';
const LACQUER_ROUGHNESS = 0.3;

const createBaseGeometry = (): LatheGeometry =>
  new LatheGeometry(
    BASE_PROFILE.map(({ r, y }) => new Vector2(r, y)),
    BASE_LATHE_SEGMENTS,
  );

const createLacquer = (): MeshStandardNodeMaterial =>
  new MeshStandardNodeMaterial({
    color: LACQUER_COLOR,
    roughness: LACQUER_ROUGHNESS,
  });

interface GlobeBaseProps {
  plaqueText: string;
}

export const GlobeBase = ({ plaqueText }: GlobeBaseProps) => {
  const geometry = useMemo(() => createBaseGeometry(), []);
  const material = useMemo(() => createLacquer(), []);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  return (
    <mesh geometry={geometry} material={material}>
      <Plaque text={plaqueText} />
    </mesh>
  );
};
