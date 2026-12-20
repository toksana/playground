'use client';

import { useGlobeStore } from '@/store/useGlobeStore';

// Top-right with a mouse; bottom-right on touch, where the shared credit takes
// the top-right corner. Same box as .pg-overlay-link (40px, centred) so the rows line up.
// Rendered inside the canvas error boundary, so it hides with the canvas.
export const QualityBadge = () => {
  const quality = useGlobeStore((s) => s.quality);
  const backend = useGlobeStore((s) => s.backend);
  const isPinned = useGlobeStore((s) => s.qualitySource === 'param');

  if (quality === null) return null;

  const parts = [quality, backend, isPinned ? 'pinned' : null].filter(
    (part) => part !== null,
  );

  return (
    <p
      aria-hidden="true"
      className="pointer-events-none fixed top-[max(0px,env(safe-area-inset-top))] right-2 flex min-h-10 items-center font-mono text-[10px] leading-none tracking-widest text-(--accent) uppercase opacity-60 pointer-coarse:top-auto pointer-coarse:bottom-[max(0px,env(safe-area-inset-bottom))]"
    >
      {parts.join(' · ')}
    </p>
  );
};
