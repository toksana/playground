import type { ComponentType, RefObject } from 'react';
import type { Group, UniformNode } from 'three/webgpu';

// What a character in the globe hands the rig: a pivot at its feet that
// tilts the whole body, and a hat (or any top piece) that lags behind.
export interface CharacterRigRefs {
  pivotRef: RefObject<Group | null>;
  hatRef: RefObject<Group | null>;
}

// What the globe hands a character: the rig refs, how much snow lies
// on it, in [0, 1], for its materials to show, and the card's hat colour.
export interface CharacterProps extends CharacterRigRefs {
  snowCover: UniformNode<'float', number>;
  hatColor?: string;
}

export type GlobeCharacterComponent = ComponentType<CharacterProps>;
