import type { Object3D } from 'three/webgpu';
import type { Vec2 } from '@/lib/santa/spring';

// (x, z) leans the object towards +x / +z: a lean along Z is a turn about
// X, and a lean along X a negative turn about Z. `yaw` turns it about its
// own up axis.
export const applyTilt = (
  object: Object3D | null,
  tilt: Vec2,
  yaw = 0,
): void => {
  object?.rotation.set(tilt.z, yaw, -tilt.x);
};
