import {
  FRAME_MARGIN,
  LANDSCAPE_ASPECT,
  PORTRAIT_ASPECT,
  PORTRAIT_FRAME_MARGIN,
} from './config';

export interface FitBox {
  halfHeight: number;
  halfWidth: number;
  // Half the box's depth along the view: its front is that much closer.
  halfDepth: number;
}

export interface FitView {
  // Vertical field of view, as PerspectiveCamera.fov.
  fovDeg: number;
  // Width / height of the viewport.
  aspect: number;
  // ≥ 1: scales the fitted distance, leaving air around the box.
  margin: number;
}

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

// Tangent of half the horizontal field of view.
export const horizontalHalfTan = (fovDeg: number, aspect: number): number =>
  Math.tan(toRadians(fovDeg) / 2) * aspect;

// Distance from the box centre at which a camera looking at it sees the
// whole of its front face: the larger of the vertical and horizontal fits.
export const cameraDistanceToFit = (box: FitBox, view: FitView): number => {
  const verticalTan = Math.tan(toRadians(view.fovDeg) / 2);
  const horizontalTan = horizontalHalfTan(view.fovDeg, view.aspect);
  const fit = Math.max(
    box.halfHeight / verticalTan,
    box.halfWidth / horizontalTan,
  );
  return fit * view.margin + box.halfDepth;
};

// Half height of the box as a camera `elevation` radians above it sees it:
// the near bottom and far top edges reach further out of the centre line.
export const tiltedHalfHeight = (box: FitBox, elevation: number): number =>
  box.halfHeight * Math.cos(elevation) +
  box.halfDepth * Math.abs(Math.sin(elevation));

// Margin for a viewport of `aspect` (width / height): tight on upright
// screens, roomy on wide ones, a straight blend in between.
export const frameMargin = (aspect: number): number => {
  const t = Math.min(
    1,
    Math.max(
      0,
      (aspect - PORTRAIT_ASPECT) / (LANDSCAPE_ASPECT - PORTRAIT_ASPECT),
    ),
  );
  return PORTRAIT_FRAME_MARGIN + (FRAME_MARGIN - PORTRAIT_FRAME_MARGIN) * t;
};
