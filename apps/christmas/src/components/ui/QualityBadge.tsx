'use client';

import { useGlobeStore } from '@/store/useGlobeStore';

// Top-right: the shared overlay uses the other corners and the top centre on
// touch. Same box as .pg-overlay-link (40px, centred) so the rows line up.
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
      className="pointer-events-none fixed top-[max(0px,env(safe-area-inset-top))] right-2 flex min-h-10 items-center font-mono text-[10px] leading-none tracking-widest text-(--accent) uppercase opacity-60"
    >
      {parts.join(' · ')}
    </p>
  );
};
