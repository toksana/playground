'use client';

import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { PerspectiveCamera } from 'three/webgpu';
import {
  CAMERA_ELEVATION_RADIANS,
  SCENE_CENTER_Y,
  SCENE_HALF_DEPTH,
  SCENE_HALF_HEIGHT,
  SCENE_HALF_WIDTH,
} from '@/lib/globe/config';
import {
  cameraDistanceToFit,
  frameMargin,
  tiltedHalfHeight,
} from '@/lib/globe/framing';

const UPRIGHT_BOX = {
  halfHeight: SCENE_HALF_HEIGHT,
  halfWidth: SCENE_HALF_WIDTH,
  halfDepth: SCENE_HALF_DEPTH,
};
// The box as the camera, looking down a little, sees it.
const SCENE_BOX = {
  ...UPRIGHT_BOX,
  halfHeight: tiltedHalfHeight(UPRIGHT_BOX, CAMERA_ELEVATION_RADIANS),
};

// Puts the camera `distance` from the scene centre, slightly above it,
// looking at the centre.
const placeCamera = (camera: PerspectiveCamera, distance: number): void => {
  camera.position.set(
    0,
    SCENE_CENTER_Y + distance * Math.sin(CAMERA_ELEVATION_RADIANS),
    distance * Math.cos(CAMERA_ELEVATION_RADIANS),
  );
  camera.lookAt(0, SCENE_CENTER_Y, 0);
};

// Keeps the whole globe and base in view on any screen shape.
export const CameraFraming = () => {
  const camera = useThree((s) => s.camera);
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);

  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera) || height === 0) return;
    const view = {
      fovDeg: camera.fov,
      aspect: width / height,
      margin: frameMargin(width / height),
    };
    placeCamera(camera, cameraDistanceToFit(SCENE_BOX, view));
  }, [camera, width, height]);

  return null;
};
