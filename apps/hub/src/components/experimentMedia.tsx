import type { ReactNode } from 'react';
import { DemoVideo } from './DemoVideo';

// Experiments with a recorded demo show it in the card instead of an icon.
export const EXPERIMENT_MEDIA: Record<string, () => ReactNode> = {
  halloween: () => (
    <DemoVideo
      webm="/demos/glowkin.webm"
      mp4="/demos/glowkin.mp4"
      poster="/demos/glowkin-poster.jpg"
      width={606}
      height={1316}
      accent="amber"
    />
  ),
  christmas: () => (
    <DemoVideo
      webm="/demos/snow-globe.webm"
      mp4="/demos/snow-globe.mp4"
      poster="/demos/snow-globe-poster.jpg"
      width={404}
      height={878}
      accent="frost"
    />
  ),
  'new-year': () => (
    <DemoVideo
      webm="/demos/sparkwish.webm"
      mp4="/demos/sparkwish.mp4"
      poster="/demos/sparkwish-poster.jpg"
      width={404}
      height={878}
      accent="violet"
    />
  ),
};
