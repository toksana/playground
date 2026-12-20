interface ToastProps {
  text: string | null;
}

// The live region stays mounted so screen readers announce each message.
export const Toast = ({ text }: ToastProps) => (
  <div
    role="status"
    aria-live="polite"
    className="pointer-events-none fixed inset-x-0 top-[max(1rem,env(safe-area-inset-top))] flex justify-center"
  >
    {text !== null && (
      <p className="rounded-full border border-(--accent)/30 bg-black/70 px-4 py-2 text-sm text-(--accent) backdrop-blur">
        {text}
      </p>
    )}
  </div>
);
