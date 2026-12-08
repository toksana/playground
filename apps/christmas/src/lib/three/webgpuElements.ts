import * as THREE from 'three/webgpu';
import { extend } from '@react-three/fiber';
import type { Catalogue, ThreeToJSXElements } from '@react-three/fiber';

// JSX elements resolve to three/webgpu classes (node materials, etc.).
declare module '@react-three/fiber' {
  // Declaration merging needs an interface, even an empty one.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface ThreeElements extends ThreeToJSXElements<typeof THREE> {}
}

// The R3F WebGPU recipe; the typings reject it only because the namespace
// also exports abstract classes (Backend), which JSX never instantiates.
extend(THREE as unknown as Catalogue);
