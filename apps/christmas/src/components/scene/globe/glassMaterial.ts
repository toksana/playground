import {
  cameraProjectionMatrix,
  cameraViewMatrix,
  color,
  dot,
  max,
  mix,
  normalView,
  positionView,
  positionViewDirection,
  pow,
  reflect,
  screenUV,
  vec2,
  vec3,
  vec4,
  viewportSharedTexture,
} from 'three/tsl';
import type { Node } from 'three/webgpu';
import { MeshBasicNodeMaterial, Vector3 } from 'three/webgpu';
import {
  GLASS_CHROMA,
  GLASS_FRESNEL_POWER,
  GLASS_HIGHLIGHT_STRENGTH,
  GLASS_LENS_STRENGTH,
  GLASS_RIM_COLOR,
  GLASS_RIM_STRENGTH,
  GLASS_SHININESS,
  GLASS_TINT,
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

// Screen position of a view-space point, y down like screenUV.
const screenUVOf = (point: Node<'vec3'>): Node<'vec2'> => {
  const clip = cameraProjectionMatrix.mul(vec4(point, 1));
  const ndc = clip.xy.div(clip.w);
  return vec2(ndc.x.mul(0.5).add(0.5), ndc.y.mul(-0.5).add(0.5));
};

// Where to read the scene behind this fragment: the fragment pulled
// towards the centre by `strength` × (1 − facing), projected back to the
// screen, so the shift scales with the globe's size on screen.
const lensUV = (strength: number): Node<'vec2'> => {
  const pull = normalView.xy.mul(facing().oneMinus().mul(strength));
  const pulled = positionView.sub(vec3(pull, 0));
  return screenUV.add(screenUVOf(pulled).sub(screenUVOf(positionView)));
};

// The inside, magnified, with each channel bent by a slightly different
// amount.
const lensColor = (): Node<'vec3'> =>
  vec3(
    viewportSharedTexture(lensUV(GLASS_LENS_STRENGTH * (1 - GLASS_CHROMA))).r,
    viewportSharedTexture(lensUV(GLASS_LENS_STRENGTH)).g,
    viewportSharedTexture(lensUV(GLASS_LENS_STRENGTH * (1 + GLASS_CHROMA))).b,
  );

// What the eye gets: the tinted inside, giving way to the reflected rim at
// grazing angles, plus the moon's highlight.
const glassColor = (): Node<'vec3'> => {
  const through = lensColor().mul(color(GLASS_TINT));
  const rim = fresnel().mul(GLASS_RIM_STRENGTH);
  return mix(through, color(GLASS_RIM_COLOR), rim).add(
    moonHighlight().mul(GLASS_HIGHLIGHT_STRENGTH),
  );
};

// Transparent only so it draws after everything inside it: the lens
// already shows what is behind, so the colour is written opaque.
export const createGlassMaterial = (): MeshBasicNodeMaterial => {
  const material = new MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
  });
  material.colorNode = glassColor();
  return material;
};
