'use client';

import { trackEvent } from '@playground/shared/analytics';
import { unlock } from '@/lib/audio/sfx';
import { requestMotionAccess } from '@/lib/input/motionPermission';
import { useGlobeStore } from '@/store/useGlobeStore';

const deviceMotionEvent = (): object | undefined =>
  typeof DeviceMotionEvent === 'undefined' ? undefined : DeviceMotionEvent;

// The first tap: unlocks sound and asks for phone motion inside the
// gesture (iOS needs both there) and gives the globe its first shake.
interface IntroOverlayProps {
  // A card's recipient is invited to shake the globe sent to them.
  isRecipient: boolean;
}

export const IntroOverlay = ({ isRecipient }: IntroOverlayProps) => {
  const isVisible = useGlobeStore((s) => s.phase === 'intro');
  const start = useGlobeStore((s) => s.start);
  const setMotionAccess = useGlobeStore((s) => s.setMotionAccess);

  if (!isVisible) return null;

  const shake = async (): Promise<void> => {
    // The prompt is requested synchronously here; the globe shakes at once
    // while the permission dialog, if any, is still open.
    unlock();
    if (isRecipient) trackEvent('card_shake_open');
    const access = requestMotionAccess(deviceMotionEvent());
    start();
    setMotionAccess(await access);
  };

  return (
    <button
      type="button"
      onClick={shake}
      className="fixed inset-0 grid place-items-center bg-black/30 text-lg tracking-widest text-(--accent) uppercase select-none"
    >
      {isRecipient ? 'Shake me' : 'Shake'}
    </button>
  );
};
