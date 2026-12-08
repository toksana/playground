import { useEffect, useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
  document.addEventListener('visibilitychange', onChange);
  return () => document.removeEventListener('visibilitychange', onChange);
};

const getSnapshot = () => document.visibilityState === 'visible';

const getServerSnapshot = () => true;

export const usePageVisible = (): boolean =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

// Calls onShown each time the tab becomes visible again; not on mount, and
// without re-rendering the caller. Pass a stable callback.
export const useOnPageShown = (onShown: () => void): void => {
  useEffect(
    () =>
      subscribe(() => {
        if (getSnapshot()) onShown();
      }),
    [onShown],
  );
};
