import { faker } from '@faker-js/faker';
import type { Point, SkyFrame, Stroke } from './types';

export const makePoint = (): Point => ({
  x: faker.number.float({ min: 0, max: 1 }),
  y: faker.number.float({ min: 0, max: 1 }),
});

export const makeStroke = (
  points = faker.number.int({ min: 1, max: 40 }),
): Stroke => Array.from({ length: points }, makePoint);

export const makeStrokes = (
  strokes = faker.number.int({ min: 1, max: 6 }),
): Stroke[] => Array.from({ length: strokes }, () => makeStroke());

export const makeFrame = (): SkyFrame => ({
  center: {
    x: faker.number.float({ min: -2, max: 2 }),
    y: faker.number.float({ min: -2, max: 4 }),
  },
  halfWidth: faker.number.float({ min: 1, max: 6 }),
  halfHeight: faker.number.float({ min: 1, max: 6 }),
  maxScale: faker.number.float({ min: 2, max: 20 }),
});
