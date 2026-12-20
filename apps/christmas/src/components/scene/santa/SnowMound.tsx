'use client';

import { useEffect, useMemo, useRef } from 'react';
import type { RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { LatheGeometry, MeshStandardNodeMaterial, Vector2 } from 'three/webgpu';
import type { Mesh } from 'three/webgpu';
import { moundProfile } from '@/lib/santa/moundProfile';
import type { MoundShape } from '@/lib/santa/moundProfile';
import type { SantaRig } from '@/lib/santa/rig';
import { SNOW_COLOR, SNOW_ROUGHNESS } from '@/lib/snow/groundMaterial';

// Points along the flank and turns around the axis: a smooth dome at a
// fifth of the screen.
const PROFILE_SEGMENTS = 8;
const LATHE_SEGMENTS = 32;

const createMoundGeometry = (shape: MoundShape): LatheGeometry =>
  new LatheGeometry(
    moundProfile(shape, PROFILE_SEGMENTS).map(({ r, y }) => new Vector2(r, y)),
    LATHE_SEGMENTS,
  );

const createSnow = (): MeshStandardNodeMaterial =>
  new MeshStandardNodeMaterial({
    color: SNOW_COLOR,
    roughness: SNOW_ROUGHNESS,
  });

interface SnowMoundProps {
  shape: MoundShape;
  rigRef: RefObject<SantaRig>;
}

// The snow a character gets buried in, standing on the floor at the
// character's feet. It grows and collapses with the rig's `mound`, set
// on the mesh every frame without re-rendering.
export const SnowMound = ({ shape, rigRef }: SnowMoundProps) => {
  const meshRef = useRef<Mesh>(null);
  const geometry = useMemo(() => createMoundGeometry(shape), [shape]);
  const material = useMemo(() => createSnow(), []);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame(() => {
    const mesh = meshRef.current;
    if (mesh === null) return;
    const { mound } = rigRef.current;
    mesh.visible = mound > 0;
    mesh.scale.y = mound;
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      visible={false}
    />
  );
};
