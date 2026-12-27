import {
  atan,
  clamp,
  color,
  instanceIndex,
  min,
  select,
  sin,
  uv,
  vec2,
} from 'three/tsl';
import { AdditiveBlending, SpriteNodeMaterial } from 'three/webgpu';
import type { FireworkSimulation } from './fireworkCompute';
import {
  decayStartNode,
  fadeNode,
  flickerPhaseNode,
  glintNode,
} from './sparkNodes';

// Stage 1 checks shape only: one warm colour, no palettes yet.
const SPARK_COLOR = '#ffd9a8';

// A soft round dot: full at the centre, gone at the sprite's edge.
const dotNode = () => {
  const edge = clamp(uv().sub(0.5).length().mul(2).oneMinus(), 0, 1);
  return edge.mul(edge);
};

// atan(0, 0) is undefined on the GPU and would lose a spark that stands still.
const STILL_EPSILON = 1e-5;

// Additive sprites, one per spark, placed by the simulation buffer.
export const createSparkMaterial = ({
  positions,
  velocities,
  uniforms: u,
}: FireworkSimulation): SpriteNodeMaterial => {
  const material = new SpriteNodeMaterial({
    blending: AdditiveBlending,
    depthWrite: false,
    transparent: true,
  });
  const decayAt = decayStartNode(u);
  const isHolding = u.time
    .greaterThanEqual(u.holdAfter)
    .and(u.time.lessThan(decayAt));
  const flicker = sin(
    u.time
      .mul(u.flickerHz)
      .mul(2 * Math.PI)
      .add(flickerPhaseNode()),
  )
    .mul(u.flickerAmount)
    .add(1);
  const isVisible = u.time.greaterThanEqual(0);

  material.positionNode = positions.element(instanceIndex);
  // The camera looks almost straight down z, so x and y are the screen axes.
  const flight = velocities.element(instanceIndex).xy;
  const streak = min(flight.length().mul(u.streak).add(1), u.maxStreak);
  material.rotationNode = atan(flight.y, flight.x.add(STILL_EPSILON));
  material.scaleNode = vec2(streak, 1).mul(u.sparkSize);
  material.colorNode = color(SPARK_COLOR).mul(
    u.sparkBrightness.mul(glintNode()),
  );
  material.opacityNode = select(isVisible, dotNode(), 0)
    .mul(fadeNode(u))
    .mul(select(isHolding, flicker, 1));
  return material;
};
