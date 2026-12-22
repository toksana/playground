'use client';

import { catchError } from 'next/error';
import type { ErrorInfo } from 'next/error';

// Shown when the renderer can't start on either backend (no WebGL 2,
// blocklisted GPU, crashed GPU process) instead of Next's error page.
// React already logs the caught error, so the fallback stays pure.
const SceneUnavailable = (_props: object, { reset }: ErrorInfo) => {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="font-mono text-sm tracking-widest text-(--accent) uppercase">
        This browser can’t render the fireworks
      </p>
      <p className="max-w-sm text-sm text-white/60">
        Try another browser, or turn on hardware acceleration.
      </p>
      <button
        type="button"
        onClick={reset}
        className="rounded-full border border-(--accent)/40 px-4 py-1.5 font-mono text-xs tracking-widest text-(--accent) uppercase hover:border-(--accent)"
      >
        Try again
      </button>
    </div>
  );
};

export const SceneErrorBoundary = catchError(SceneUnavailable);
