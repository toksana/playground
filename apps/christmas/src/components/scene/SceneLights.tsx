'use client';

// Cold night: a blue sky fill and a moon from the upper left, low enough
// that the drift's slopes catch it.
const SKY = '#9db8e0';
const GROUND = '#1a2233';
const SKY_INTENSITY = 0.9;
const MOON = '#dfe9ff';
const MOON_INTENSITY = 2.2;
const MOON_POSITION = [-2, 2.5, 2] as const;

export const SceneLights = () => (
  <>
    <hemisphereLight args={[SKY, GROUND, SKY_INTENSITY]} />
    <directionalLight
      color={MOON}
      intensity={MOON_INTENSITY}
      position={MOON_POSITION}
    />
  </>
);
