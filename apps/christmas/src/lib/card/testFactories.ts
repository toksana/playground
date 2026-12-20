import { faker } from '@faker-js/faker';
import { HAT_COLORS } from './palette';
import { MAX_MSG, MAX_TO } from './schema';
import type { Card } from './schema';

export const makeCard = (overrides: Partial<Card> = {}): Card => ({
  to: faker.person.firstName().slice(0, MAX_TO),
  msg: faker.lorem.sentence().slice(0, MAX_MSG).trim(),
  hat: faker.number.int({ min: 0, max: HAT_COLORS.length - 1 }),
  ...overrides,
});
