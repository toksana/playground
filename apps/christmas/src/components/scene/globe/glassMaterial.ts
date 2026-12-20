import {
  cameraViewMatrix,
  color,
  dot,
  max,
  normalView,
  positionViewDirection,
  pow,
  reflect,
  vec4,
} from 'three/tsl';
import type { Node } from 'three/webgpu';
import { AdditiveBlending, MeshBasicNodeMaterial, Vector3 } from 'three/webgpu';
import {
  GLASS_FRESNEL_POWER,
  GLASS_HIGHLIGHT_STRENGTH,
  GLASS_RIM_COLOR,
  GLASS_RIM_STRENGTH,
  GLASS_SHININESS,
} from '@/lib/globe/config';
import { MOON_POSITION } from '@/lib/theme';

const MOON_DIRECTION = new Vector3(...MOON_POSITION).normalize();

// 1 facing the camera, 0 at the silhouette.
const facing = (): Node<'float'> =>
  dot(normalView, positionViewDirection).clamp(0, 1);

// Schlick-style rim term: 0 facing the camera, 1 at grazing angles.
const fresnel = (): Node<'float'> =>
  pow(facing().oneMinus(), GLASS_FRESNEL_POWER);

// Sharp reflection of the moon, as a directional light seen in the glass.
const moonHighlight = (): Node<'float'> => {
  const moonView = cameraViewMatrix.mul(vec4(MOON_DIRECTION, 0)).xyz;
  const mirrored = reflect(positionViewDirection.negate(), normalView);
  return pow(max(dot(mirrored, moonView), 0), GLASS_SHININESS);
};

// Light the glass itself adds on top of what is behind it.
const glassSheen = (): Node<'vec3'> =>
  color(GLASS_RIM_COLOR)
    .mul(fresnel().mul(GLASS_RIM_STRENGTH))
    .add(moonHighlight().mul(GLASS_HIGHLIGHT_STRENGTH));

export const createGlassMaterial = (): MeshBasicNodeMaterial => {
  const material = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  material.colorNode = glassSheen();
  return material;
};
