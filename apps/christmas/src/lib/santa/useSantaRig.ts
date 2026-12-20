'use client';

import type { RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ShakeState } from '@/lib/input/shakeImpulse';
import { applyTilt } from '@/lib/three/applyTilt';
import type { CharacterRigRefs } from './characterSlot';
import { stepSantaRig } from './rig';
import type { SantaRig } from './rig';

// The hat is a child of the tilted body, so it gets only the difference.
// The pivot also hops and wiggles while he shakes the snow off.
const applyPose = (
  { pivotRef, hatRef }: CharacterRigRefs,
  { body, hat, hop, shiver }: SantaRig,
): void => {
  applyTilt(pivotRef.current, body, shiver);
  pivotRef.current?.position.setY(hop.y);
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
