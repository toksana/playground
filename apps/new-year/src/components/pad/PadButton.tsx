import type { ReactNode } from 'react';

interface PadButtonProps {
  onClick: () => void;
  disabled?: boolean;
  isPrimary?: boolean;
  children: ReactNode;
}

export const PadButton = ({
  onClick,
  disabled = false,
  isPrimary = false,
  children,
}: PadButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`rounded-full border px-4 py-1.5 font-mono text-xs tracking-widest uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent) disabled:cursor-not-allowed disabled:opacity-35 ${
      isPrimary
        ? 'border-(--accent) bg-(--accent) text-black enabled:hover:brightness-110'
        : 'border-white/25 text-white/80 enabled:hover:border-white/60'
    }`}
  >
    {children}
  </button>
);
