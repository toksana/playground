'use client';

import type { RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three/webgpu';
import type { ShakeState } from '@/lib/input/shakeImpulse';
import type { CharacterRigRefs } from './characterSlot';
import { stepSantaRig } from './rig';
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

// Steps the pure rig in `rigRef` every frame from the shake, poses
// the character and hands on its snow cover. All state lives in refs:
// nothing re-renders per frame.
export const useSantaRig = (
  rigRef: RefObject<SantaRig>,
  shake: RefObject<ShakeState>,
  refs: CharacterRigRefs,
  setSnowCover: (cover: number) => void,
): void => {
  useFrame((_, delta) => {
    const randomAngle = Math.random() * 2 * Math.PI;
    const { energy, direction } = shake.current;
    const input = { energy, direction, randomAngle };
    rigRef.current = stepSantaRig(rigRef.current, input, delta);
    applyPose(refs, rigRef.current);
    setSnowCover(rigRef.current.snowCover);
  });
};
