'use client';

import { useRef } from 'react';
import { useSkyStore } from '@/store/useSkyStore';
import { PadControls } from './PadControls';
import { PaletteSwatches } from './PaletteSwatches';
import { PresetButtons } from './PresetButtons';
import { usePadCanvas } from './usePadCanvas';
import { useStrokeCapture } from './useStrokeCapture';

// The square pad and its buttons; it steps aside while a salvo flies, so
// the whole sky is free for the firework.
export const DrawPad = () => {
  const strokes = useSkyStore((s) => s.strokes);
  const addStroke = useSkyStore((s) => s.addStroke);
  const isFlying = useSkyStore((s) => s.salvo.stage === 'flying');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawLive = usePadCanvas(canvasRef, strokes);
  const handlers = useStrokeCapture(drawLive, addStroke);

  return (
    <section
      aria-label="Draw your firework"
      inert={isFlying}
      className={`fixed inset-x-0 bottom-0 flex flex-col items-center gap-3 px-4 pb-[calc(max(1rem,env(safe-area-inset-bottom))+0.5rem)] transition-[opacity,translate] duration-500 motion-reduce:translate-none ${
        isFlying ? 'translate-y-8 opacity-0' : 'opacity-100'
      }`}
    >
      <canvas
        ref={canvasRef}
        aria-label="Drawing pad"
        className="aspect-square w-[min(80vw,22rem,45svh)] cursor-crosshair touch-none rounded-2xl border border-(--accent)/30 bg-white/4"
        {...handlers}
      />
      <div className="flex items-center gap-2">
        <PaletteSwatches />
        <span aria-hidden className="h-6 w-px bg-white/20" />
        <PresetButtons />
      </div>
      <PadControls />
    </section>
  );
};
