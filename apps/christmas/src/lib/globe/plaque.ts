import { COVE_END, COVE_START, coveRadiusAt } from './baseProfile';
import { PLAQUE_HEIGHT, PLAQUE_STAND_OFF, PLAQUE_WIDTH } from './config';

// A band of a cone, as CylinderGeometry takes it: the plaque's shape.
export interface PlaqueFrustum {
  radiusTop: number;
  radiusBottom: number;
  height: number;
  centerY: number;
  // Angle the band spans around the axis, centred on +z.
  thetaLength: number;
}

// Centred halfway up the cove, the plaque follows the cove's chord between
// its top and bottom edges; the cove is scooped in, so the chord stays in
// front of the wood.
export const plaqueFrustum = (): PlaqueFrustum => {
  const centerY = (COVE_START.y + COVE_END.y) / 2;
  const radiusAt = (y: number) =>
    coveRadiusAt(COVE_START, COVE_END, y) + PLAQUE_STAND_OFF;
  const radiusTop = radiusAt(centerY + PLAQUE_HEIGHT / 2);
  const radiusBottom = radiusAt(centerY - PLAQUE_HEIGHT / 2);
  const middleRadius = (radiusTop + radiusBottom) / 2;
  return {
    radiusTop,
    radiusBottom,
    height: PLAQUE_HEIGHT,
    centerY,
    thetaLength: PLAQUE_WIDTH / middleRadius,
  };
};
