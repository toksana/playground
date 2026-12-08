import { WebGPURenderer } from 'three/webgpu';
import type { GLProps } from '@react-three/fiber';
import type { RendererBackend } from '@/store/useGlobeStore';

type GLFactoryProps = Parameters<
  Extract<GLProps, (...args: never[]) => unknown>
>[0];

const isWebGLBackend = (backend: object): boolean =>
  'isWebGLBackend' in backend && backend.isWebGLBackend === true;

// Async R3F `gl` factory. Without forceWebGL the renderer still drops to
// WebGL 2 by itself when WebGPU init fails, so the real backend is reported.
export const createRenderer =
  (forceWebGL: boolean, onBackend: (backend: RendererBackend) => void) =>
  async ({ canvas }: GLFactoryProps): Promise<WebGPURenderer> => {
    // <Canvas> always renders into a DOM canvas; OffscreenCanvas is worker-only.
    if (!(canvas instanceof HTMLCanvasElement)) {
      throw new Error('createRenderer expects an HTMLCanvasElement');
    }
    const renderer = new WebGPURenderer({
      canvas,
      forceWebGL,
      antialias: false,
      powerPreference: 'high-performance',
    });
    await renderer.init();
    onBackend(isWebGLBackend(renderer.backend) ? 'webgl2' : 'webgpu');
    return renderer;
  };
