'use client';

import { useEffect, useMemo, useRef } from 'react';
import type { RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  IcosahedronGeometry,
  Matrix4,
  MeshStandardNodeMaterial,
} from 'three/webgpu';
import type { InstancedMesh } from 'three/webgpu';
import { PUFF_COUNT } from '@/lib/santa/config';
import type { SantaRig } from '@/lib/santa/rig';
import type { SantaState } from '@/lib/santa/santaMachine';
import { createPuff, isPuffing, stepPuff } from '@/lib/santa/snowPuff';
import type { PuffOrigin, PuffPiece } from '@/lib/santa/snowPuff';
import { SNOW_COLOR, SNOW_ROUGHNESS } from '@/lib/snow/groundMaterial';

// A lump is a few flakes stuck together: a bit bigger than one flake.
const LUMP_RADIUS = 0.012;
const HIDDEN = new Matrix4().makeScale(0, 0, 0);

const createLumpMaterial = (): MeshStandardNodeMaterial =>
  new MeshStandardNodeMaterial({
    color: SNOW_COLOR,
    roughness: SNOW_ROUGHNESS,
  });

// Writes each lump's place into the instances; dead lumps shrink to 0.
const writeLumps = (
  mesh: InstancedMesh,
  pieces: readonly PuffPiece[],
  matrix: Matrix4,
): void => {
  pieces.forEach(({ alive, position: { x, y, z } }, i) => {
    mesh.setMatrixAt(i, alive ? matrix.makeTranslation(x, y, z) : HIDDEN);
  });
  mesh.instanceMatrix.needsUpdate = true;
};

// Starts a puff on the frame the rig goes from buried to shaking off.
const startsPuff = (previous: SantaState, next: SantaState): boolean =>
  previous === 'buried' && next === 'shakeOff';

interface SnowPuffProps {
  origin: PuffOrigin;
  rigRef: RefObject<SantaRig>;
}

// Snow lumps that fly off the character's shoulders when it shakes the
// snow off. Simulated on the CPU in refs; nothing re-renders per frame.
export const SnowPuff = ({ origin, rigRef }: SnowPuffProps) => {
  const meshRef = useRef<InstancedMesh>(null);
  const pieces = useRef<PuffPiece[]>([]);
  const previousState = useRef<SantaState>('idle');
  const matrix = useMemo(() => new Matrix4(), []);
  const geometry = useMemo(() => new IcosahedronGeometry(LUMP_RADIUS, 0), []);
  const material = useMemo(() => createLumpMaterial(), []);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    const { state } = rigRef.current;
    if (startsPuff(previousState.current, state))
      pieces.current = createPuff(PUFF_COUNT, origin, Math.random);
    previousState.current = state;
    if (mesh === null) return;
    pieces.current = stepPuff(pieces.current, delta);
    mesh.visible = isPuffing(pieces.current);
    if (mesh.visible) writeLumps(mesh, pieces.current, matrix);
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, PUFF_COUNT]}
      visible={false}
      frustumCulled={false}
    />
  );
};
