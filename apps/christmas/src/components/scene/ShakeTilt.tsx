'use client';

import { useRef } from 'react';
import type { ReactNode, RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three/webgpu';
import { SCENE_BOTTOM_Y } from '@/lib/globe/config';
import {
  DRAG_TILT_DAMPING_RATIO,
  DRAG_TILT_FREQUENCY_HZ,
} from '@/lib/input/config';
import { SPRING_AT_REST, springParams, stepSpring } from '@/lib/santa/spring';
import type { Spring2, Vec2 } from '@/lib/santa/spring';
import { applyTilt } from '@/lib/three/applyTilt';

const TILT_PARAMS = springParams(
  DRAG_TILT_FREQUENCY_HZ,
  DRAG_TILT_DAMPING_RATIO,
);

interface ShakeTiltProps {
  // Where the drag wants the globe to lean; upright when nobody drags.
  target: RefObject<Vec2>;
  children: ReactNode;
}

// Rocks its children about the bottom of the base, as if the globe were
// tipped on the table, following `target` on a spring.
export const ShakeTilt = ({ target, children }: ShakeTiltProps) => {
  const pivotRef = useRef<Group>(null);
  const spring = useRef<Spring2>(SPRING_AT_REST);

  useFrame((_, delta) => {
    spring.current = stepSpring(
      spring.current,
      target.current,
      TILT_PARAMS,
      delta,
    );
    applyTilt(pivotRef.current, spring.current);
  });

  return (
    <group ref={pivotRef} position={[0, SCENE_BOTTOM_Y, 0]}>
      <group position={[0, -SCENE_BOTTOM_Y, 0]}>{children}</group>
    </group>
  );
};
