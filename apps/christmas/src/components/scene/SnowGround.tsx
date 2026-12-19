'use client';

import { useEffect, useMemo } from 'react';
import { RingGeometry } from 'three/webgpu';
import { FLOOR_RADIUS, FLOOR_Y } from '@/lib/snow/config';
import { createGroundMaterial } from '@/lib/snow/groundMaterial';
import type { Heightmap } from '@/lib/snow/heightmapCompute';

// Flat disc when there's no drift to follow.
const FLAT_RINGS = 1;
const FLAT_SECTORS = 64;

// One ring per cell from the centre to the rim; enough sectors that the
// outer triangles are about a cell wide (rim length / cell size = π × size).
const createGroundGeometry = (size: number | null): RingGeometry => {
  const rings = size === null ? FLAT_RINGS : size / 2;
  const sectors = size === null ? FLAT_SECTORS : Math.ceil(Math.PI * size);
  const geometry = new RingGeometry(0, FLOOR_RADIUS, sectors, rings);
  return geometry.rotateX(-Math.PI / 2);
};

interface SnowGroundProps {
  heightmap: Heightmap | null;
}

export const SnowGround = ({ heightmap }: SnowGroundProps) => {
  const size = heightmap?.size ?? null;
  const geometry = useMemo(() => createGroundGeometry(size), [size]);
  const material = useMemo(() => createGroundMaterial(heightmap), [heightmap]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  return <mesh geometry={geometry} material={material} position-y={FLOOR_Y} />;
};
