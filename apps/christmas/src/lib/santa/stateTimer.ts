// Seconds spent in the current state: back to 0 on the frame the state
// changes, otherwise the frame time is added.
export const stepStateSeconds = (
  stateSeconds: number,
  changed: boolean,
  deltaSeconds: number,
): number => (changed ? 0 : stateSeconds + Math.max(0, deltaSeconds));
