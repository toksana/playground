import {
  PUFF_DRAG_PER_SECOND,
  PUFF_GRAVITY,
  PUFF_LIFE_MAX,
  PUFF_LIFE_MIN,
  PUFF_OUT_SPEED_MAX,
  PUFF_OUT_SPEED_MIN,
  PUFF_UP_SPEED_MAX,
  PUFF_UP_SPEED_MIN,
} from './config';
import type { Vec3 } from './proxySpheres';

// A lump of snow thrown off the character, relative to its feet: the
// floor is y = 0.
export interface PuffPiece {
  position: Vec3;
  velocity: Vec3;
  age: number;
  life: number;
  alive: boolean;
}

// Where the lumps start: a ring around the shoulders.
export interface PuffOrigin {
  y: number;
  radius: number;
}

const between = (min: number, max: number, t: number): number =>
  min + (max - min) * t;

// `random` returns values in [0, 1); each lump draws four of them.
const createPiece = (
  { y, radius }: PuffOrigin,
  random: () => number,
): PuffPiece => {
  const angle = random() * 2 * Math.PI;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const out = between(PUFF_OUT_SPEED_MIN, PUFF_OUT_SPEED_MAX, random());
  return {
    position: { x: cos * radius, y, z: sin * radius },
    velocity: {
      x: cos * out,
      y: between(PUFF_UP_SPEED_MIN, PUFF_UP_SPEED_MAX, random()),
      z: sin * out,
    },
    age: 0,
    life: between(PUFF_LIFE_MIN, PUFF_LIFE_MAX, random()),
    alive: true,
  };
};

export const createPuff = (
  count: number,
  origin: PuffOrigin,
  random: () => number,
): PuffPiece[] =>
  Array.from({ length: count }, () => createPiece(origin, random));

// Velocity first (drag, then gravity), then position. A lump dies when it
// reaches the floor or outlives its life; dead lumps stay put.
const stepPiece = (piece: PuffPiece, dt: number): PuffPiece => {
  if (!piece.alive) return piece;
  const keep = Math.exp(-PUFF_DRAG_PER_SECOND * dt);
  const velocity = {
    x: piece.velocity.x * keep,
    y: piece.velocity.y * keep - PUFF_GRAVITY * dt,
    z: piece.velocity.z * keep,
  };
  const position = {
    x: piece.position.x + velocity.x * dt,
    y: piece.position.y + velocity.y * dt,
    z: piece.position.z + velocity.z * dt,
  };
  const age = piece.age + dt;
  const alive = position.y > 0 && age < piece.life;
  return { position, velocity, age, life: piece.life, alive };
};

export const stepPuff = (
  pieces: readonly PuffPiece[],
  deltaSeconds: number,
): PuffPiece[] => {
  const dt = Math.max(0, deltaSeconds);
  return pieces.map((piece) => stepPiece(piece, dt));
};

export const isPuffing = (pieces: readonly PuffPiece[]): boolean =>
  pieces.some((piece) => piece.alive);
