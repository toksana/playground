import { useSyncExternalStore } from 'react';
import { readDebugParam } from '@/lib/debugFlags';

// Read once per mount: a client navigation that only changes the query keeps
// the page mounted, so toggling ?debug that way needs a reload. Fine for a
// developer flag; not worth a router dependency.
const subscribe = () => () => {};

const getSnapshot = () => readDebugParam(window.location.search);

const getServerSnapshot = () => false;

export const useDebugFlag = (): boolean =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
