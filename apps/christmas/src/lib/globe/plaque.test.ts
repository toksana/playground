import { describe, expect, it } from 'vitest';
import { COVE_END, COVE_START, coveRadiusAt } from './baseProfile';
import { PLAQUE_HEIGHT, PLAQUE_STAND_OFF, PLAQUE_WIDTH } from './config';
import { plaqueFrustum } from './plaque';

// Points checked along the plaque's height.
const STEPS = 50;

const frustumRadiusAt = (y: number): number => {
  const { radiusTop, radiusBottom, height, centerY } = plaqueFrustum();
  const t = (y - (centerY - height / 2)) / height;
  return radiusBottom + (radiusTop - radiusBottom) * t;
};

describe('plaqueFrustum', () => {
  it('sits within the cove', () => {
    // Arrange
    const { centerY, height } = plaqueFrustum();

    // Act
    const [bottom, top] = [centerY - height / 2, centerY + height / 2];

    // Assert
    expect(bottom).toBeGreaterThanOrEqual(COVE_START.y);
    expect(top).toBeLessThanOrEqual(COVE_END.y);
    expect(height).toBe(PLAQUE_HEIGHT);
  });

  it('stays in front of the wood along its whole height', () => {
    // Arrange
    const { centerY, height } = plaqueFrustum();
    const heights = Array.from(
      { length: STEPS + 1 },
      (_, i) => centerY - height / 2 + (height * i) / STEPS,
    );

    // Act
    const gaps = heights.map(
      (y) => frustumRadiusAt(y) - coveRadiusAt(COVE_START, COVE_END, y),
    );

    // Assert
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(PLAQUE_STAND_OFF - 1e-9);
  });

  it('spans the plaque width around its middle', () => {
    // Arrange
    const { radiusTop, radiusBottom, thetaLength } = plaqueFrustum();

    // Act
    const arc = ((radiusTop + radiusBottom) / 2) * thetaLength;

    // Assert
    expect(arc).toBeCloseTo(PLAQUE_WIDTH);
  });
});
