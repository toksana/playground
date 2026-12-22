import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import { readDebugParam, readQualityParam } from './debugFlags';
import { QUALITY_LEVELS } from './quality/presets';

describe('readQualityParam', () => {
  it('reads a valid level among other params', () => {
    const level = faker.helpers.arrayElement(QUALITY_LEVELS);
    const search = `?debug&seed=${faker.string.alphanumeric(8)}&quality=${level}`;

    const parsed = readQualityParam(search);

    expect(parsed).toBe(level);
  });

  it('returns null when the param is missing or unknown', () => {
    const unknown = faker.string.alpha({ length: 12 });

    const results = ['', '?debug', `?quality=${unknown}`].map(readQualityParam);

    expect(results).toEqual([null, null, null]);
  });
});

describe('readDebugParam', () => {
  it('is on with or without a value, among other params', () => {
    const level = faker.helpers.arrayElement(QUALITY_LEVELS);
    const searches = [
      '?debug',
      `?quality=${level}&debug`,
      `?debug=${faker.string.alphanumeric(4)}`,
    ];

    const results = searches.map(readDebugParam);

    expect(results).toEqual([true, true, true]);
  });

  it('is off without the param', () => {
    const level = faker.helpers.arrayElement(QUALITY_LEVELS);

    const results = ['', `?quality=${level}`, '?debugging'].map(readDebugParam);

    expect(results).toEqual([false, false, false]);
  });
});
