import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { STRONG_SHAKE_ENERGY } from './config';
import { driftExposure, liftChance } from './erosion';
import type { DriftTaps } from './erosion';

const SAMPLES = 200;

const randomHeight = () => faker.number.float({ min: 0, max: 0.2 });
const randomStep = () => faker.number.float({ min: 0.005, max: 0.1 });
const randomUnit = () => faker.number.float({ min: 0, max: 1 });

const makeTaps = (): DriftTaps => ({
  center: randomHeight(),
  left: randomHeight(),
  right: randomHeight(),
  near: randomHeight(),
  far: randomHeight(),
});

const flatTaps = (height: number): DriftTaps => ({
  center: height,
  left: height,
  right: height,
  near: height,
  far: height,
});

describe('driftExposure', () => {
  it('stays within [0, 1] for any taps', () => {
    // Arrange
    const cases = Array.from({ length: SAMPLES }, () => ({
      taps: makeTaps(),
      step: randomStep(),
    }));

    // Act
    const exposures = cases.map(({ taps, step }) => driftExposure(taps, step));

    // Assert
    exposures.forEach((exposure) => {
      expect(exposure).toBeGreaterThanOrEqual(0);
      expect(exposure).toBeLessThanOrEqual(1);
    });
  });

  it('is 0 on flat snow', () => {
    // Arrange
    const taps = flatTaps(randomHeight());

    // Act
    const exposure = driftExposure(taps, randomStep());

    // Assert
    expect(exposure).toBe(0);
  });

  it('is above 0 on a crest over flat neighbours', () => {
    // Arrange
    const ground = randomHeight();
    const bump = faker.number.float({ min: 0.001, max: 0.05 });
    const taps = { ...flatTaps(ground), center: ground + bump };

    // Act
    const exposure = driftExposure(taps, randomStep());

    // Assert
    expect(exposure).toBeGreaterThan(0);
  });

  it('is 0 at the bottom of a symmetric hollow', () => {
    // Arrange
    const rim = randomHeight();
    const dip = faker.number.float({ min: 0.001, max: rim });
    const taps = { ...flatTaps(rim), center: rim - dip };

    // Act
    const exposure = driftExposure(taps, randomStep());

    // Assert
    expect(exposure).toBe(0);
  });

  it('ignores a height shift shared by every tap', () => {
    // Arrange
    const taps = makeTaps();
    const step = randomStep();
    const shift = faker.number.float({ min: -0.1, max: 0.1 });
    const shifted = {
      center: taps.center + shift,
      left: taps.left + shift,
      right: taps.right + shift,
      near: taps.near + shift,
      far: taps.far + shift,
    };

    // Act
    const before = driftExposure(taps, step);
    const after = driftExposure(shifted, step);

    // Assert
    expect(after).toBeCloseTo(before, 10);
  });
});

describe('liftChance', () => {
  it('stays within [0, 1] for any energy and exposure', () => {
    // Arrange
    const cases = Array.from({ length: SAMPLES }, () => ({
      energy: randomUnit(),
      exposure: randomUnit(),
    }));

    // Act
    const chances = cases.map(({ energy, exposure }) =>
      liftChance(energy, exposure),
    );

    // Assert
    chances.forEach((chance) => {
      expect(chance).toBeGreaterThanOrEqual(0);
      expect(chance).toBeLessThanOrEqual(1);
    });
  });

  it('is 0 when nobody shakes', () => {
    // Act
    const chance = liftChance(0, randomUnit());

    // Assert
    expect(chance).toBe(0);
  });

  it('never drops as energy grows', () => {
    // Arrange
    const exposure = randomUnit();
    const energies = Array.from({ length: SAMPLES }, randomUnit).sort(
      (a, b) => a - b,
    );

    // Act
    const chances = energies.map((energy) => liftChance(energy, exposure));

    // Assert
    chances.slice(1).forEach((chance, i) => {
      expect(chance).toBeGreaterThanOrEqual(chances[i]);
    });
  });

  it('never drops as exposure grows', () => {
    // Arrange
    const energy = randomUnit();
    const exposures = Array.from({ length: SAMPLES }, randomUnit).sort(
      (a, b) => a - b,
    );

    // Act
    const chances = exposures.map((exposure) => liftChance(energy, exposure));

    // Assert
    chances.slice(1).forEach((chance, i) => {
      expect(chance).toBeGreaterThanOrEqual(chances[i]);
    });
  });

  it('leaves sheltered snow alone on a weak shake', () => {
    // Arrange
    const energy = faker.number.float({ min: 0, max: STRONG_SHAKE_ENERGY });

    // Act
    const chance = liftChance(energy, 0);

    // Assert
    expect(chance).toBe(0);
  });

  it('takes some sheltered snow on a strong shake', () => {
    // Arrange
    const energy = faker.number.float({
      min: STRONG_SHAKE_ENERGY + 0.01,
      max: 1,
    });

    // Act
    const chance = liftChance(energy, 0);

    // Assert
    expect(chance).toBeGreaterThan(0);
  });

  it('lifts exposed snow more readily on a strong shake than a weak one', () => {
    // Arrange
    const exposure = faker.number.float({ min: 0.01, max: 1 });
    const weak = faker.number.float({ min: 0.01, max: STRONG_SHAKE_ENERGY });
    const strong = faker.number.float({
      min: STRONG_SHAKE_ENERGY + 0.01,
      max: 1,
    });

    // Act
    const weakChance = liftChance(weak, exposure) / weak;
    const strongChance = liftChance(strong, exposure) / strong;

    // Assert
    expect(strongChance).toBeGreaterThan(weakChance);
  });
});
