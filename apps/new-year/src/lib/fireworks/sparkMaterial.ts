import { clamp, color, instanceIndex, select, sin, uv } from 'three/tsl';
import { AdditiveBlending, SpriteNodeMaterial } from 'three/webgpu';
import type { FireworkSimulation } from './fireworkCompute';
import { decayStartNode, flickerPhaseNode, glintNode } from './sparkNodes';

// Stage 1 checks shape only: one warm colour, no palettes yet.
const SPARK_COLOR = '#ffd9a8';

// A soft round dot: full at the centre, gone at the sprite's edge.
const dotNode = () => {
  const edge = clamp(uv().sub(0.5).length().mul(2).oneMinus(), 0, 1);
  return edge.mul(edge);
};

// Additive sprites, one per spark, placed by the simulation buffer.
export const createSparkMaterial = ({
  positions,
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
  const fade = clamp(u.time.sub(decayAt).div(u.decaySeconds), 0, 1).oneMinus();
  const isVisible = u.time.greaterThanEqual(0);

  material.positionNode = positions.element(instanceIndex);
  material.scaleNode = u.sparkSize;
  material.colorNode = color(SPARK_COLOR).mul(
    u.sparkBrightness.mul(glintNode()),
  );
  material.opacityNode = select(isVisible, dotNode(), 0)
    .mul(fade)
    .mul(select(isHolding, flicker, 1));
  return material;
};
