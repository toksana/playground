// DeviceMotion access. iOS Safari hides motion behind
// DeviceMotionEvent.requestPermission(), which only works inside a tap;
// other browsers send events without asking. lib.dom doesn't type it.

export type MotionAccess = 'granted' | 'denied' | 'not-needed' | 'unsupported';

interface PermissionPrompt {
  requestPermission: () => Promise<unknown>;
}

const hasPermissionPrompt = (ctor: object): ctor is PermissionPrompt =>
  'requestPermission' in ctor && typeof ctor.requestPermission === 'function';

// Pass the DeviceMotionEvent constructor (undefined where it doesn't exist).
// The prompt is requested before the first await, so a caller in a click
// handler still counts as a user gesture.
export const requestMotionAccess = async (
  deviceMotionEvent: object | undefined,
): Promise<MotionAccess> => {
  if (deviceMotionEvent === undefined) return 'unsupported';
  if (!hasPermissionPrompt(deviceMotionEvent)) return 'not-needed';
  try {
    const answer = await deviceMotionEvent.requestPermission();
    return answer === 'granted' ? 'granted' : 'denied';
  } catch (error) {
    // Rejected outside a gesture or on an insecure origin: no motion.
    if (error instanceof Error) console.warn('Motion access:', error.message);
    return 'denied';
  }
};

// Whether motion events will arrive after this answer.
export const isMotionAllowed = (access: MotionAccess): boolean =>
  access === 'granted' || access === 'not-needed';
