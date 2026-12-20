import { MeshStandardNodeMaterial } from 'three/webgpu';
import type { UniformNode } from 'three/webgpu';
import { DEFAULT_HAT_COLOR } from '@/lib/card/palette';
import { withSnowCover } from './snowMask';

const SUIT_COLOR = DEFAULT_HAT_COLOR;
const FUR_COLOR = '#f4f1ea';
const LEATHER_COLOR = '#1b1b1f';
const SKIN_COLOR = '#f2c4a0';
const GOLD_COLOR = '#e0b040';

// Felt and fur scatter light; only the buckle shines.
const CLOTH_ROUGHNESS = 0.85;
const LEATHER_ROUGHNESS = 0.5;
const SKIN_ROUGHNESS = 0.7;
const GOLD_ROUGHNESS = 0.3;
const GOLD_METALNESS = 1;

export interface SantaMaterials {
  suit: MeshStandardNodeMaterial;
  fur: MeshStandardNodeMaterial;
  leather: MeshStandardNodeMaterial;
  skin: MeshStandardNodeMaterial;
  gold: MeshStandardNodeMaterial;
  hat: MeshStandardNodeMaterial;
}

const material = (color: string, roughness: number, metalness = 0) =>
  new MeshStandardNodeMaterial({ color, roughness, metalness });

const createBareMaterials = (hatColor: string): SantaMaterials => ({
  suit: material(SUIT_COLOR, CLOTH_ROUGHNESS),
  fur: material(FUR_COLOR, CLOTH_ROUGHNESS),
  leather: material(LEATHER_COLOR, LEATHER_ROUGHNESS),
  skin: material(SKIN_COLOR, SKIN_ROUGHNESS),
  gold: material(GOLD_COLOR, GOLD_ROUGHNESS, GOLD_METALNESS),
  hat: material(hatColor, CLOTH_ROUGHNESS),
});

// One material per colour, shared by every part that wears it; all of
// them whiten on top as `snowCover` grows.
export const createSantaMaterials = (
  hatColor: string,
  snowCover: UniformNode<'float', number>,
): SantaMaterials => {
  const materials = createBareMaterials(hatColor);
  Object.values(materials).forEach((m) => withSnowCover(m, snowCover));
  return materials;
};

export const disposeSantaMaterials = (materials: SantaMaterials): void => {
  Object.values(materials).forEach((m) => m.dispose());
};
