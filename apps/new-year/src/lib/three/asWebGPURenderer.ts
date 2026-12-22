import { WebGPURenderer } from 'three/webgpu';

// R3F types `state.gl` as WebGLRenderer; createRenderer always returns a
// WebGPURenderer (with either backend), which is what compute() needs.
export const asWebGPURenderer = (gl: unknown): WebGPURenderer => {
  if (!(gl instanceof WebGPURenderer)) {
    throw new Error('Expected the WebGPURenderer from createRenderer');
  }
  return gl;
};
