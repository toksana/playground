import type { ComponentType, RefObject } from 'react';
import type { Group } from 'three/webgpu';

// What a character in the globe hands the rig: a pivot at its feet that
// tilts the whole body, and a hat (or any top piece) that lags behind.
export interface CharacterRigRefs {
  pivotRef: RefObject<Group | null>;
  hatRef: RefObject<Group | null>;
}

export type GlobeCharacterComponent = ComponentType<CharacterRigRefs>;
