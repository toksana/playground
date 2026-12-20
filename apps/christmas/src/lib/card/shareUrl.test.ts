import { HUB_URL } from '@playground/shared/links';
import { describe, expect, it } from 'vitest';
import { decodeCard } from './codec';
import { buildCardUrl, buildShareText } from './shareUrl';
import { makeCard } from './testFactories';

const PREFIX = `${HUB_URL}/christmas/c/`;

describe('buildCardUrl', () => {
  it('points at the public /christmas/c/<code> route', () => {
    // Arrange
    const card = makeCard();

    // Act
    const url = buildCardUrl(card);

    // Assert
    expect(url.startsWith(PREFIX)).toBe(true);
    expect(url.slice(PREFIX.length)).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it('carries the whole card in the code', () => {
    // Arrange
    const card = makeCard();

    // Act
    const url = buildCardUrl(card);

    // Assert
    expect(decodeCard(url.slice(PREFIX.length))).toEqual(card);
  });
});

describe('buildShareText', () => {
  it('names the recipient', () => {
    // Arrange
    const card = makeCard();

    // Act
    const text = buildShareText(card);

    // Assert
    expect(text).toContain(card.to);
  });
});
