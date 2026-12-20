import { faker } from '@faker-js/faker';
import { describe, expect, it, vi } from 'vitest';
import { shareCard } from './share';

const url = (): string => faker.internet.url();
const text = (): string => faker.lorem.sentence();

describe('shareCard', () => {
  it('opens the share sheet with the text and url when it exists', async () => {
    // Arrange
    const share = vi.fn(async () => {});
    const writeText = vi.fn(async () => {});
    const [link, message] = [url(), text()];

    // Act
    const mode = await shareCard(link, message, {
      share,
      clipboard: { writeText },
    });

    // Assert
    expect(mode).toBe('share');
    expect(share).toHaveBeenCalledWith({ text: message, url: link });
    expect(writeText).not.toHaveBeenCalled();
  });

  it('copies the url when there is no share sheet', async () => {
    // Arrange
    const writeText = vi.fn(async () => {});
    const link = url();

    // Act
    const mode = await shareCard(link, text(), { clipboard: { writeText } });

    // Assert
    expect(mode).toBe('clipboard');
    expect(writeText).toHaveBeenCalledWith(link);
  });

  it('treats a closed share sheet as shared', async () => {
    // Arrange
    const share = vi.fn(async () => {
      throw new DOMException('closed', 'AbortError');
    });

    // Act
    const mode = await shareCard(url(), text(), { share });

    // Assert
    expect(mode).toBe('share');
  });

  it('passes other share failures on', async () => {
    // Arrange
    const share = vi.fn(async () => {
      throw new DOMException('denied', 'NotAllowedError');
    });

    // Act
    const result = shareCard(url(), text(), { share });

    // Assert
    await expect(result).rejects.toThrow('denied');
  });

  it('fails when neither share nor clipboard exists', async () => {
    // Act
    const result = shareCard(url(), text(), {});

    // Assert
    await expect(result).rejects.toThrow();
  });
});
