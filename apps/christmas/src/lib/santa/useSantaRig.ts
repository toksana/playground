'use client';

import { useRef } from 'react';
import type { RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three/webgpu';
import type { CharacterRigRefs } from './characterSlot';
import { createSantaRig, stepSantaRig } from './rig';
import type { SantaRig } from './rig';
import type { Vec2 } from './spring';

// (x, z) leans him towards +x / +z: a lean along Z is a turn about X, and
// a lean along X a negative turn about Z.
const applyTilt = (group: Group | null, tilt: Vec2): void => {
  group?.rotation.set(tilt.z, 0, -tilt.x);
};

// The hat is a child of the tilted body, so it gets only the difference.
const applyPose = (
  { pivotRef, hatRef }: CharacterRigRefs,
  { body, hat }: SantaRig,
): void => {
  applyTilt(pivotRef.current, body);
  applyTilt(hatRef.current, { x: hat.x - body.x, z: hat.z - body.z });
};

// Steps the pure rig every frame from the shake energy, poses the
// character and hands on its snow cover. All state lives in a ref:
// nothing re-renders per frame.
export const useSantaRig = (
  energy: RefObject<number>,
  refs: CharacterRigRefs,
  setSnowCover: (cover: number) => void,
): RefObject<SantaRig> => {
  const rig = useRef<SantaRig>(createSantaRig());

  useFrame((_, delta) => {
    const randomAngle = Math.random() * 2 * Math.PI;
    const input = { energy: energy.current, randomAngle };
    rig.current = stepSantaRig(rig.current, input, delta);
    applyPose(refs, rig.current);
    setSnowCover(rig.current.snowCover);
  });

  return rig;
};
