'use client';

import { useEffect, useMemo } from 'react';
import { RingGeometry } from 'three/webgpu';
import { FLOOR_RADIUS, FLOOR_Y } from '@/lib/snow/config';
import type { DriftField } from '@/lib/snow/driftField';
import { createGroundMaterial } from '@/lib/snow/groundMaterial';

// One ring per cell from the centre to the rim; enough sectors that the
// outer triangles are about a cell wide (rim length / cell size = π × cells).
const createGroundGeometry = (resolution: number): RingGeometry => {
  const rings = resolution / 2;
  const sectors = Math.ceil(Math.PI * resolution);
  const geometry = new RingGeometry(0, FLOOR_RADIUS, sectors, rings);
  return geometry.rotateX(-Math.PI / 2);
};

interface SnowGroundProps {
  field: DriftField;
}

export const SnowGround = ({ field }: SnowGroundProps) => {
  const geometry = useMemo(
    () => createGroundGeometry(field.resolution),
    [field.resolution],
  );
  const material = useMemo(() => createGroundMaterial(field), [field]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  return <mesh geometry={geometry} material={material} position-y={FLOOR_Y} />;
};
