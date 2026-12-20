import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { HAT_COLORS } from './palette';
import { MAX_MSG, MAX_TO, parseCard } from './schema';
import { makeCard } from './testFactories';

describe('parseCard', () => {
  it('accepts random valid cards as they are', () => {
    // Arrange
    const cards = Array.from({ length: 50 }, () => makeCard());

    // Act
    const parsed = cards.map(parseCard);

    // Assert
    expect(parsed).toEqual(cards);
  });

  it('trims the text', () => {
    // Arrange
    const card = makeCard();

    // Act
    const parsed = parseCard({
      ...card,
      to: `  ${card.to} `,
      msg: ` ${card.msg}\n`,
    });

    // Assert
    expect(parsed).toEqual(card);
  });

  it('accepts the length limits and an empty message', () => {
    // Arrange
    const card = makeCard({ to: 'a'.repeat(MAX_TO), msg: 'b'.repeat(MAX_MSG) });

    // Act
    const atLimits = parseCard(card);
    const noMessage = parseCard({ ...card, msg: '' });

    // Assert
    expect(atLimits).toEqual(card);
    expect(noMessage?.msg).toBe('');
  });

  it.each([
    ['an empty name', { to: '' }],
    ['a blank name', { to: '   ' }],
    ['a name over the limit', { to: 'a'.repeat(MAX_TO + 1) }],
    ['a message over the limit', { msg: 'b'.repeat(MAX_MSG + 1) }],
    ['a negative hat', { hat: -1 }],
    ['a hat past the palette', { hat: HAT_COLORS.length }],
    ['a fractional hat', { hat: 0.5 }],
  ])('rejects %s', (_, overrides) => {
    // Arrange
    const card = { ...makeCard(), ...overrides };

    // Act
    const parsed = parseCard(card);

    // Assert
    expect(parsed).toBeNull();
  });

  it.each([null, undefined, faker.lorem.word(), 42, [], {}])(
    'rejects %j',
    (value) => {
      // Act
      const parsed = parseCard(value);

      // Assert
      expect(parsed).toBeNull();
    },
  );
});
