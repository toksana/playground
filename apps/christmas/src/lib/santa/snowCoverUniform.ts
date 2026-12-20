import { uniform } from 'three/tsl';
import type { UniformNode } from 'three/webgpu';

export interface SnowCoverUniform {
  // Read by the character's materials.
  node: UniformNode<'float', number>;
  // Written once a frame by the rig.
  set: (cover: number) => void;
}

// The uniform is written through `set`, outside React, as the snow
// simulation writes its own uniforms.
export const createSnowCoverUniform = (): SnowCoverUniform => {
  const node = uniform(0);
  return {
    node,
    set: (cover) => {
      node.value = cover;
    },
  };
};
