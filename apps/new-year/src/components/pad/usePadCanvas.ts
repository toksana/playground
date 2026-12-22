import { useCallback, useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { Stroke } from '@/lib/drawing/types';
import { drawAll, drawStroke, setupInk } from './padRender';

// Pad side in CSS pixels; the context is scaled by the device pixel ratio.
const cssSizeOf = (canvas: HTMLCanvasElement): number =>
  canvas.getBoundingClientRect().width;

// Keeps the backing store sharp at any size and repaints the committed
// strokes on every change. Returns the painter for the stroke in progress,
// which draws outside React.
export const usePadCanvas = (
  ref: RefObject<HTMLCanvasElement | null>,
  strokes: readonly Stroke[],
): ((live: Stroke) => void) => {
  const strokesRef = useRef(strokes);

  const paint = useCallback(
    (live: Stroke | null) => {
      const canvas = ref.current;
      const ctx = canvas?.getContext('2d');
      if (canvas == null || ctx == null) return;
      const size = cssSizeOf(canvas);
      const dpr = window.devicePixelRatio;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawAll(ctx, strokesRef.current, size);
      if (live !== null) {
        setupInk(ctx, size);
        drawStroke(ctx, live, size);
      }
    },
    [ref],
  );

  useEffect(() => {
    strokesRef.current = strokes;
    paint(null);
  }, [strokes, paint]);

  useEffect(() => {
    const canvas = ref.current;
    if (canvas === null) return;
    const observer = new ResizeObserver(() => {
      const size = cssSizeOf(canvas);
      canvas.width = Math.round(size * window.devicePixelRatio);
      canvas.height = canvas.width;
      paint(null);
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [ref, paint]);

  return paint;
};
