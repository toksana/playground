'use client';

import { useAudioStore } from '@/store/useAudioStore';
import { useGlobeStore } from '@/store/useGlobeStore';

// 44px touch target in the top-right corner, out of the drag's way.
// Hidden during the intro: sound only starts with the Shake tap.
export const MuteButton = () => {
  const isVisible = useGlobeStore((s) => s.phase === 'playing');
  const muted = useAudioStore((s) => s.muted);
  const toggleMuted = useAudioStore((s) => s.toggleMuted);

  if (!isVisible) return null;

  return (
    <button
      type="button"
      aria-label={muted ? 'Unmute sound' : 'Mute sound'}
      aria-pressed={muted}
      onClick={toggleMuted}
      className="fixed top-[max(1rem,env(safe-area-inset-top))] right-4 grid size-11 place-items-center rounded-full border border-(--accent)/30 bg-black/40 text-(--accent) backdrop-blur transition-colors select-none active:bg-(--accent)/20 pointer-coarse:top-[max(2.75rem,calc(env(safe-area-inset-top)+2.5rem))]"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M11 5 6 9H3v6h3l5 4V5Z" />
        {muted ? (
          <path d="m16 9 5 6m0-6-5 6" />
        ) : (
          <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
        )}
      </svg>
    </button>
  );
};
