import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import {
  BURY_CALM_SECONDS,
  FALL_ANGLE,
  FALLEN_ANGLE,
  GET_UP_CALM_SECONDS,
  KICK_PER_ENERGY,
  MOUND_RISE_SECONDS,
  SETTLED_ANGLE,
  SHAKE_OFF_SECONDS,
  SNOW_COVER_FILL_SECONDS,
} from './config';
import {
  clampToGround,
  createSantaRig,
  energyKick,
  stepSantaRig,
  tiltRate,
} from './rig';
import type { SantaRig } from './rig';
import { SPRING_AT_REST, springAngle } from './spring';
import type { Spring2, Vec2 } from './spring';

const FPS = 60;
const DT = 1 / FPS;
const SAMPLES = 100;

const randomAngle = () => faker.number.float({ min: 0, max: 2 * Math.PI });
const randomSpring = (): Spring2 => ({
  x: faker.number.float({ min: -3, max: 3 }),
  z: faker.number.float({ min: -3, max: 3 }),
  vx: faker.number.float({ min: -10, max: 10 }),
  vz: faker.number.float({ min: -10, max: 10 }),
});

// Feeds one energy value per frame; keeps the rig after every frame.
// `angle` is the random angle offered on each frame; `direction` the
// shake's direction on every frame (null = Space-like, no direction).
const simulate = (
  energies: number[],
  angle: number | (() => number),
  start: SantaRig = createSantaRig(),
  direction: Vec2 | null = null,
): SantaRig[] =>
  energies.reduce<SantaRig[]>((trace, energy) => {
    const randomAngle = typeof angle === 'number' ? angle : angle();
    const previous = trace.at(-1) ?? start;
    const input = { energy, randomAngle, direction };
    return [...trace, stepSantaRig(previous, input, DT)];
  }, []);

const directionAt = (angle: number): Vec2 => ({
  x: Math.cos(angle),
  z: Math.sin(angle),
});

const frames = (seconds: number, energy: number): number[] =>
  Array.from({ length: Math.round(seconds * FPS) }, () => energy);

// A full-strength shake from calm: energy jumps to 1 and drains away.
const toppleEnergies = (): number[] => [1, 0.5, 0.2, 0.05];

// Calm long enough to be buried and for the mound to reach his waist.
const buryEnergies = (): number[] =>
  frames(BURY_CALM_SECONDS + MOUND_RISE_SECONDS + 1, 0);

describe('energyKick', () => {
  it('pushes by the energy rise along the angle and never on decay', () => {
    // Arrange
    const cases = Array.from({ length: SAMPLES }, () => ({
      previous: faker.number.float({ min: 0, max: 1 }),
      next: faker.number.float({ min: 0, max: 1 }),
      angle: randomAngle(),
    }));

    // Act
    const wrong = cases.filter(({ previous, next, angle }) => {
      const kick = energyKick(previous, next, angle);
      const expected = Math.max(0, next - previous) * KICK_PER_ENERGY;
      const along = kick.x * Math.cos(angle) + kick.z * Math.sin(angle);
      return (
        Math.abs(springAngle(kick) - expected) > 1e-9 ||
        Math.abs(along - expected) > 1e-9
      );
    });

    // Assert
    expect(wrong).toEqual([]);
  });
});

describe('clampToGround', () => {
  it('never lets the tilt pass FALLEN_ANGLE or keep moving outward', () => {
    // Arrange
    const springs = Array.from({ length: SAMPLES }, randomSpring);

    // Act
    const clamped = springs.map(clampToGround);

    // Assert
    const through = clamped.filter(
      (s) =>
        springAngle(s) > FALLEN_ANGLE + 1e-9 ||
        (springAngle(s) >= FALLEN_ANGLE - 1e-9 && tiltRate(s) > 1e-9),
    );
    expect(through).toEqual([]);
  });

  it('leaves a spring inside FALLEN_ANGLE untouched', () => {
    // Arrange
    const spring: Spring2 = {
      ...randomSpring(),
      x: FALLEN_ANGLE / 2,
      z: 0,
    };

    // Act
    const clamped = clampToGround(spring);

    // Assert
    expect(clamped).toEqual(spring);
  });
});

describe('stepSantaRig', () => {
  it('stays idle and upright when nobody shakes', () => {
    // Arrange
    const energies = frames(5, 0);

    // Act
    const end = simulate(energies, randomAngle()).at(-1);

    // Assert
    expect(end?.state).toBe('idle');
    expect(end?.body).toEqual(SPRING_AT_REST);
  });

  it('wobbles after one press and settles without falling', () => {
    // Arrange
    const energies = [0.45, ...frames(8, 0)];

    // Act
    const trace = simulate(energies, randomAngle());

    // Assert
    const states = new Set(trace.map((r) => r.state));
    expect([...states].sort()).toEqual(['idle', 'wobble']);
    expect(trace.at(-1)?.state).toBe('idle');
  });

  it('falls in the shake direction and lies at FALLEN_ANGLE', () => {
    // Arrange
    const angle = randomAngle();
    const energies = [...toppleEnergies(), ...frames(1, 0.01)];

    // Act
    const end = simulate(energies, angle).at(-1);

    // Assert
    expect(end?.state).toBe('fallen');
    expect(springAngle(end?.body ?? SPRING_AT_REST)).toBeCloseTo(
      FALLEN_ANGLE,
      2,
    );
    expect(end?.fallDirection.x).toBeCloseTo(Math.cos(angle), 5);
    expect(end?.fallDirection.z).toBeCloseTo(Math.sin(angle), 5);
    expect(springAngle(end?.hat ?? SPRING_AT_REST)).toBeCloseTo(
      FALLEN_ANGLE,
      1,
    );
  });

  it('keeps the direction a shake started with until calm', () => {
    // Arrange
    const angles = Array.from({ length: 10 }, randomAngle);
    const nextAngle = () => angles.shift() ?? randomAngle();
    const energies = [0.45, 0.6, 0.8, 1, 0.9];

    // Act
    const trace = simulate(energies, nextAngle);

    // Assert
    const first = trace[0].shakeAngle;
    expect(trace.filter((r) => r.shakeAngle !== first)).toEqual([]);
  });

  it('leans along a directed shake, whatever random angle is offered', () => {
    // Arrange
    const angle = randomAngle();
    const energies = [0.45, ...frames(0.2, 0.3)];

    // Act
    const trace = simulate(
      energies,
      randomAngle,
      undefined,
      directionAt(angle),
    );

    // Assert
    const peak = trace.reduce((a, b) =>
      springAngle(b.body) > springAngle(a.body) ? b : a,
    );
    const lean = Math.atan2(peak.body.z, peak.body.x);
    expect(Math.cos(lean - angle)).toBeCloseTo(1, 3);
  });

  it('turns to a new direction mid-shake', () => {
    // Arrange
    const [first, second] = [randomAngle(), randomAngle()];
    const shaking = simulate(
      [0.45, 0.6],
      randomAngle,
      undefined,
      directionAt(first),
    );

    // Act
    const turned = simulate(
      [0.8],
      randomAngle,
      shaking.at(-1),
      directionAt(second),
    );

    // Assert
    expect(Math.cos(turned[0].shakeAngle - second)).toBeCloseTo(1, 9);
  });

  it('stays down while any shaking goes on', () => {
    // Arrange
    const shaking = faker.number.float({ min: 0.001, max: 0.05 });
    const energies = [
      ...toppleEnergies(),
      ...frames(GET_UP_CALM_SECONDS * 3, shaking),
    ];

    // Act
    const trace = simulate(energies, randomAngle());

    // Assert
    const fellAt = trace.findIndex((r) => r.state === 'fallen');
    const after = trace.slice(fellAt).filter((r) => r.state !== 'fallen');
    expect(fellAt).toBeGreaterThan(-1);
    expect(after).toEqual([]);
  });

  it('gets up once calm, without falling again, and ends upright', () => {
    // Arrange
    const energies = [
      ...toppleEnergies(),
      ...frames(GET_UP_CALM_SECONDS + 8, 0),
    ];

    // Act
    const trace = simulate(energies, randomAngle());

    // Assert
    const states = trace.map((r) => r.state);
    const firstUp = states.indexOf('rising');
    expect(firstUp).toBeGreaterThan(states.indexOf('fallen'));
    expect(states.slice(firstUp)).not.toContain('fallen');
    expect(trace.at(-1)?.state).toBe('idle');
    expect(springAngle(trace.at(-1)?.body ?? randomSpring())).toBeLessThan(
      SETTLED_ANGLE,
    );
  });

  it('never tilts past FALLEN_ANGLE for random shaking', () => {
    // Arrange
    const energies = Array.from({ length: 10 * FPS }, () =>
      faker.number.float({ min: 0, max: 1 }),
    );

    // Act
    const trace = simulate(energies, randomAngle());

    // Assert
    const through = trace.filter(
      (r) => springAngle(r.body) > FALLEN_ANGLE + 1e-9,
    );
    expect(through).toEqual([]);
  });

  it('keeps the hat behind the body after a push, then lines it up', () => {
    // Arrange
    const energies = [0.45, ...frames(8, 0)];

    // Act
    const trace = simulate(energies, randomAngle());

    // Assert
    const early = trace[3];
    const end = trace.at(-1);
    expect(springAngle(early.hat)).toBeLessThan(springAngle(early.body));
    expect(springAngle(early.body)).toBeLessThan(FALL_ANGLE);
    expect(end?.hat.x).toBeCloseTo(end?.body.x ?? NaN, 3);
    expect(end?.hat.z).toBeCloseTo(end?.body.z ?? NaN, 3);
  });

  it('gets snowy while calm and loses the snow when he falls', () => {
    // Arrange
    const calm = frames(SNOW_COVER_FILL_SECONDS + 1, 0);
    const energies = [...calm, ...toppleEnergies(), ...frames(0.5, 0.01)];

    // Act
    const trace = simulate(energies, randomAngle());

    // Assert
    expect(trace[calm.length - 1].snowCover).toBe(1);
    expect(trace.at(-1)?.state).toBe('fallen');
    expect(trace.at(-1)?.snowCover).toBe(0);
  });

  it('gets buried after a long calm, under a full mound and snow', () => {
    // Arrange
    const energies = buryEnergies();

    // Act
    const trace = simulate(energies, randomAngle());

    // Assert
    const buriedAt = trace.findIndex((r) => r.state === 'buried');
    expect(buriedAt / FPS).toBeCloseTo(BURY_CALM_SECONDS, 1);
    expect(trace.at(-1)?.state).toBe('buried');
    expect(trace.at(-1)?.mound).toBe(1);
    expect(trace.at(-1)?.snowCover).toBe(1);
  });

  it('shakes it off at a light shake, then settles bare', () => {
    // Arrange
    const buried = simulate(buryEnergies(), randomAngle()).at(-1);
    const shake = faker.number.float({ min: 0.01, max: 0.3 });
    const energies = [shake, ...frames(SHAKE_OFF_SECONDS + 8, 0)];

    // Act
    const trace = simulate(energies, randomAngle(), buried);

    // Assert
    const states = trace.map((r) => r.state);
    expect(states[0]).toBe('shakeOff');
    expect(states).toContain('wobble');
    expect(trace[0].snowCover).toBe(0);
    expect(trace.at(-1)?.state).toBe('idle');
    expect(trace.at(-1)?.mound).toBe(0);
  });

  it('hops and wiggles while shaking off, and lands still', () => {
    // Arrange
    const buried = simulate(buryEnergies(), randomAngle()).at(-1);
    const energies = [0.2, ...frames(SHAKE_OFF_SECONDS + 1, 0)];

    // Act
    const trace = simulate(energies, randomAngle(), buried);

    // Assert
    const shakingOff = trace.filter((r) => r.state === 'shakeOff');
    expect(Math.max(...shakingOff.map((r) => r.hop.y))).toBeGreaterThan(0);
    expect(shakingOff.some((r) => r.shiver !== 0)).toBe(true);
    expect(trace.at(-1)?.hop).toEqual({ y: 0, vy: 0 });
    expect(trace.at(-1)?.shiver).toBe(0);
  });

  it('never falls while shaking it off, however hard the shake', () => {
    // Arrange
    const buried = simulate(buryEnergies(), randomAngle()).at(-1);
    const energies = [...toppleEnergies(), ...frames(SHAKE_OFF_SECONDS, 0)];

    // Act
    const trace = simulate(energies, randomAngle(), buried);

    // Assert
    const shakingOff = trace.filter((r) => r.state === 'shakeOff');
    expect(shakingOff.length).toBeGreaterThan(0);
    expect(trace.map((r) => r.state)).not.toContain('fallen');
  });
});
