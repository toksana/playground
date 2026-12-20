'use client';

import { useEffect, useState } from 'react';

const TOAST_MS = 2400;

interface ToastMessage {
  text: string;
  // A new id restarts the timer even when the text repeats.
  id: number;
}

export interface ToastControls {
  text: string | null;
  show: (text: string) => void;
}

// One message at a time; it hides itself after `durationMs`.
export const useToast = (durationMs = TOAST_MS): ToastControls => {
  const [message, setMessage] = useState<ToastMessage | null>(null);

  useEffect(() => {
    if (message === null) return;
    const timer = setTimeout(() => setMessage(null), durationMs);
    return () => clearTimeout(timer);
  }, [message, durationMs]);

  return {
    text: message?.text ?? null,
    show: (text) => setMessage((prev) => ({ text, id: (prev?.id ?? 0) + 1 })),
  };
};
