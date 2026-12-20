'use client';

import { useEffect } from 'react';
import type { RefObject } from 'react';
import { useThree } from '@react-three/fiber';
import type { Vec2 } from '@/lib/santa/spring';
import { dragImpulse, dragTiltTarget } from './dragImpulse';
import type { Impulse } from './shakeImpulse';

const UPRIGHT: Vec2 = { x: 0, z: 0 };
const MS_PER_SECOND = 1000;

interface DragPoint {
  x: number;
  y: number;
  timeMs: number;
}

interface Drag {
  pointerId: number;
  start: DragPoint;
  last: DragPoint;
}

// Keeps the drag going when the finger leaves the canvas. Only a nicety:
// the browser refuses it for a pointer that is already gone (a very quick
// tap, a synthetic event), and the drag works without it.
const tryCapture = (canvas: HTMLCanvasElement, pointerId: number): void => {
  try {
    canvas.setPointerCapture(pointerId);
  } catch (error) {
    if (!(error instanceof DOMException && error.name === 'NotFoundError')) {
      throw error;
    }
  }
};

const pointOf = (event: PointerEvent): DragPoint => ({
  x: event.clientX,
  y: event.clientY,
  timeMs: event.timeStamp,
});

// Dragging on the canvas tilts the globe after the finger (`tiltTarget`,
// back upright on release) and shakes it by how fast it moves.
// One pointer at a time. `apply` must be stable. Inside <Canvas> only.
export const useDragShake = (
  apply: (impulse: Impulse) => void,
  tiltTarget: RefObject<Vec2>,
): void => {
  const canvas = useThree((s) => s.gl.domElement);
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);

  useEffect(() => {
    const viewport = Math.min(width, height);
    let drag: Drag | null = null;

    const onDown = (event: PointerEvent) => {
      if (drag !== null || !event.isPrimary) return;
      const point = pointOf(event);
      drag = { pointerId: event.pointerId, start: point, last: point };
      tryCapture(canvas, event.pointerId);
    };
    const onMove = (event: PointerEvent) => {
      if (drag?.pointerId !== event.pointerId) return;
      const point = pointOf(event);
      const delta = { dx: point.x - drag.last.x, dy: point.y - drag.last.y };
      const seconds = (point.timeMs - drag.last.timeMs) / MS_PER_SECOND;
      apply(dragImpulse(delta, seconds, viewport));
      const offset = { dx: point.x - drag.start.x, dy: point.y - drag.start.y };
      tiltTarget.current = dragTiltTarget(offset, viewport);
      drag = { ...drag, last: point };
    };
    const onUp = (event: PointerEvent) => {
      if (drag?.pointerId !== event.pointerId) return;
      drag = null;
      tiltTarget.current = UPRIGHT;
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    return () => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      tiltTarget.current = UPRIGHT;
    };
  }, [canvas, width, height, apply, tiltTarget]);
};
