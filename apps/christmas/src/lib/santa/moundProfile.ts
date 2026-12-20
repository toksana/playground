import type { ProfilePoint } from '@/lib/globe/baseProfile';

export interface MoundShape {
  // Radius where the mound meets the floor.
  baseRadius: number;
  // Radius of its flat top, around the character.
  topRadius: number;
  // Height of the flat top over the floor.
  height: number;
}

// A snow pile for LatheGeometry: a convex quarter ellipse from the floor
// at `baseRadius` up to the top edge, then flat in to the axis. Bottom to
// top, as LatheGeometry wants for outward normals; open underneath.
export const moundProfile = (
  { baseRadius, topRadius, height }: MoundShape,
  segments: number,
): ProfilePoint[] => {
  const flank = Array.from({ length: segments + 1 }, (_, i) => {
    const angle = (i / segments) * (Math.PI / 2);
    return {
      r: topRadius + (baseRadius - topRadius) * Math.cos(angle),
      y: height * Math.sin(angle),
    };
  });
  return [...flank, { r: 0, y: height }];
};
