import { useRef } from 'react';
import type { PointerEvent } from 'react';
import { appendPoint, toPadPoint } from '@/lib/drawing/capture';
import type { Stroke } from '@/lib/drawing/types';

export interface StrokeHandlers {
  onPointerDown: (event: PointerEvent<HTMLCanvasElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLCanvasElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLCanvasElement>) => void;
  onPointerCancel: (event: PointerEvent<HTMLCanvasElement>) => void;
}

const pointOf = (event: PointerEvent<HTMLCanvasElement>) =>
  toPadPoint(
    event.clientX,
    event.clientY,
    event.currentTarget.getBoundingClientRect(),
  );

// One pointer draws at a time; the stroke lives in a ref until it ends, so
// moves never re-render React.
export const useStrokeCapture = (
  onLive: (stroke: Stroke) => void,
  onCommit: (stroke: Stroke) => void,
): StrokeHandlers => {
  const live = useRef<{ pointerId: number; stroke: Stroke } | null>(null);

  const end = (event: PointerEvent<HTMLCanvasElement>, keep: boolean) => {
    if (live.current?.pointerId !== event.pointerId) return;
    const { stroke } = live.current;
    live.current = null;
    if (keep) onCommit(stroke);
    else onLive([]);
  };

  return {
    onPointerDown: (event) => {
      if (live.current !== null || event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      live.current = { pointerId: event.pointerId, stroke: [pointOf(event)] };
      onLive(live.current.stroke);
    },
    onPointerMove: (event) => {
      if (live.current?.pointerId !== event.pointerId) return;
      // Coalesced events keep fast strokes smooth on 120 Hz pointers.
      const events = event.nativeEvent.getCoalescedEvents?.() ?? [];
      const box = event.currentTarget.getBoundingClientRect();
      const points = (events.length > 0 ? events : [event.nativeEvent]).map(
        (e) => toPadPoint(e.clientX, e.clientY, box),
      );
      live.current.stroke = points.reduce(
        (stroke, point) => appendPoint(stroke, point),
        live.current.stroke,
      );
      onLive(live.current.stroke);
    },
    onPointerUp: (event) => end(event, true),
    onPointerCancel: (event) => end(event, false),
  };
};
