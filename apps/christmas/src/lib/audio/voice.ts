import { NOISE_SECONDS, SILENT_GAIN, STOP_MARGIN_SECONDS } from './config';

// Building blocks the synthesised sounds share.

const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();

const createNoise = (context: BaseAudioContext): AudioBuffer => {
  const length = Math.round(context.sampleRate * NOISE_SECONDS);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const samples = buffer.getChannelData(0);
  samples.forEach((_, i) => {
    samples[i] = Math.random() * 2 - 1;
  });
  return buffer;
};

// White noise, made once per context.
export const noiseBuffer = (context: BaseAudioContext): AudioBuffer => {
  const cached = noiseBuffers.get(context);
  if (cached !== undefined) return cached;
  const buffer = createNoise(context);
  noiseBuffers.set(context, buffer);
  return buffer;
};

export interface Envelope {
  startTime: number;
  peak: number;
  attackSeconds: number;
  decaySeconds: number;
}

// A gain that rises fast to `peak` and fades out exponentially; returns
// when the voice can stop.
export const applyEnvelope = (
  gain: AudioParam,
  { startTime, peak, attackSeconds, decaySeconds }: Envelope,
): number => {
  const peakTime = startTime + attackSeconds;
  const endTime = peakTime + decaySeconds;
  gain.setValueAtTime(0, startTime);
  gain.linearRampToValueAtTime(Math.max(peak, SILENT_GAIN), peakTime);
  gain.exponentialRampToValueAtTime(SILENT_GAIN, endTime);
  return endTime + STOP_MARGIN_SECONDS;
};

// Starts a one-shot source, stops it at `stopTime` and lets the nodes go
// once it has ended.
export const playOnce = (
  source: AudioScheduledSourceNode,
  nodes: AudioNode[],
  startTime: number,
  stopTime: number,
): void => {
  source.addEventListener('ended', () =>
    [source, ...nodes].forEach((node) => node.disconnect()),
  );
  source.start(startTime);
  source.stop(stopTime);
};
