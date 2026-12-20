import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { decodeCard, encodeCard, MAX_CODE_LENGTH } from './codec';
import { MAX_MSG, MAX_TO } from './schema';
import { makeCard } from './testFactories';

const BASE64URL = /^[A-Za-z0-9_-]+$/;

const codeOf = (value: unknown): string =>
  Buffer.from(JSON.stringify(value)).toString('base64url');

describe('card codec', () => {
  it('round-trips random cards', () => {
    // Arrange
    const cards = Array.from({ length: 50 }, () => makeCard());

    // Act
    const decoded = cards.map((card) => decodeCard(encodeCard(card)));

    // Assert
    expect(decoded).toEqual(cards);
  });

  it('round-trips non-Latin text and emoji', () => {
    // Arrange
    const card = makeCard({
      to: 'Аня 🎅',
      msg: 'С Новым годом! ❄️ 雪 — ünïcødé',
    });

    // Act
    const decoded = decodeCard(encodeCard(card));

    // Assert
    expect(decoded).toEqual(card);
  });

  it('makes URL-safe codes within the length cap, even at the limits', () => {
    // Arrange
    const widest = makeCard({
      to: '🎄'.repeat(MAX_TO / 2),
      msg: '🎁'.repeat(MAX_MSG / 2),
    });
    const cards = [widest, ...Array.from({ length: 50 }, () => makeCard())];

    // Act
    const codes = cards.map(encodeCard);

    // Assert
    codes.forEach((code) => {
      expect(code).toMatch(BASE64URL);
      expect(code.length).toBeLessThanOrEqual(MAX_CODE_LENGTH);
    });
  });

  it('reads the documented v1 wire format', () => {
    // Arrange
    const card = makeCard();
    const code = codeOf({ v: 1, t: card.to, m: card.msg, h: card.hat });

    // Act
    const decoded = decodeCard(code);

    // Assert
    expect(decoded).toEqual(card);
  });

  it.each([
    ['an empty code', ''],
    ['non-base64url characters', 'abc+/=='],
    ['random text', faker.lorem.word()],
    ['an over-long code', 'A'.repeat(MAX_CODE_LENGTH + 1)],
    [
      'bytes that are not UTF-8',
      Buffer.from([0xff, 0xfe, 0xfd]).toString('base64url'),
    ],
    [
      'valid UTF-8 that is not JSON',
      Buffer.from('not json').toString('base64url'),
    ],
    ['JSON that is not an object', codeOf([1, 2, 3])],
    ['JSON null', codeOf(null)],
    ['a wrong version', codeOf({ v: 2, t: 'Ann', m: '', h: 0 })],
    ['a missing version', codeOf({ t: 'Ann', m: '', h: 0 })],
    ['a hat out of the palette', codeOf({ v: 1, t: 'Ann', m: '', h: 99 })],
    [
      'a name over the limit',
      codeOf({ v: 1, t: 'a'.repeat(MAX_TO + 1), m: '', h: 0 }),
    ],
    ['a name of the wrong type', codeOf({ v: 1, t: 7, m: '', h: 0 })],
  ])('gives null for %s', (_, code) => {
    // Act
    const decoded = decodeCard(code);

    // Assert
    expect(decoded).toBeNull();
  });
});
