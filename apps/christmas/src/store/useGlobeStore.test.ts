import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_HAT_COLOR, HAT_COLORS, hatColorOf } from '@/lib/card/palette';
import { makeCard } from '@/lib/card/testFactories';
import { DEFAULT_PLAQUE_TEXT } from '@/lib/globe/config';
import { QUALITY_LEVELS } from '@/lib/quality/presets';
import {
  EMPTY_CARD,
  selectCanDowngrade,
  selectHatColor,
  selectPlaqueText,
  useGlobeStore,
} from './useGlobeStore';

const initialState = useGlobeStore.getInitialState();

beforeEach(() => {
  useGlobeStore.setState(initialState, true);
});

describe('useGlobeStore', () => {
  it('starts without a quality level or backend', () => {
    const { quality, backend } = useGlobeStore.getState();

    expect(quality).toBeNull();
    expect(backend).toBeNull();
  });

  it('stores the detected quality with its source and pointer type', () => {
    const level = faker.helpers.arrayElement(QUALITY_LEVELS);
    const isCoarsePointer = faker.datatype.boolean();

    useGlobeStore.getState().initQuality(level, 'param', isCoarsePointer);

    const state = useGlobeStore.getState();
    expect(state.quality).toBe(level);
    expect(state.qualitySource).toBe('param');
    expect(state.isCoarsePointer).toBe(isCoarsePointer);
  });

  it('downgrades auto quality one step and stops at the lowest WebGPU level', () => {
    useGlobeStore.getState().initQuality('high', 'auto', false);

    useGlobeStore.getState().downgradeQuality();
    const afterFirst = useGlobeStore.getState();
    useGlobeStore.getState().downgradeQuality();
    const afterSecond = useGlobeStore.getState();

    expect(afterFirst.quality).toBe('low');
    expect(afterSecond).toBe(afterFirst);
  });

  it('never downgrades quality pinned by the URL', () => {
    useGlobeStore.getState().initQuality('high', 'param', false);
    const before = useGlobeStore.getState();

    useGlobeStore.getState().downgradeQuality();

    expect(useGlobeStore.getState()).toBe(before);
    expect(useGlobeStore.getState().quality).toBe('high');
  });

  it('ignores downgrades before detection', () => {
    useGlobeStore.getState().downgradeQuality();

    expect(useGlobeStore.getState().quality).toBeNull();
  });

  it('switches to the fallback preset when the renderer lands on WebGL', () => {
    const level = faker.helpers.arrayElement(QUALITY_LEVELS);
    useGlobeStore.getState().initQuality(level, 'auto', false);

    useGlobeStore.getState().setBackend('webgl2');

    const { quality, backend } = useGlobeStore.getState();
    expect(quality).toBe('fallback');
    expect(backend).toBe('webgl2');
  });

  it('keeps the preset when the renderer runs on WebGPU', () => {
    const level = faker.helpers.arrayElement(QUALITY_LEVELS);
    useGlobeStore.getState().initQuality(level, 'auto', false);

    useGlobeStore.getState().setBackend('webgpu');

    const { quality, backend } = useGlobeStore.getState();
    expect(quality).toBe(level);
    expect(backend).toBe('webgpu');
  });
});

describe('intro and motion', () => {
  it('starts in the intro with motion off', () => {
    const { phase, isMotionOn } = useGlobeStore.getState();

    expect(phase).toBe('intro');
    expect(isMotionOn).toBe(false);
  });

  it('plays after start', () => {
    useGlobeStore.getState().start();

    expect(useGlobeStore.getState().phase).toBe('playing');
  });

  it('turns motion on only when the browser allows it', () => {
    const cases = (
      ['granted', 'denied', 'not-needed', 'unsupported'] as const
    ).map((access) => {
      useGlobeStore.getState().setMotionAccess(access);
      return { access, isMotionOn: useGlobeStore.getState().isMotionOn };
    });

    expect(cases.filter((c) => c.isMotionOn).map((c) => c.access)).toEqual([
      'granted',
      'not-needed',
    ]);
  });
});

describe('selectCanDowngrade', () => {
  it('is true only for auto quality that has a lower WebGPU level', () => {
    const cases = QUALITY_LEVELS.flatMap((level) =>
      (['auto', 'param'] as const).map((source) => ({ level, source })),
    );

    const allowed = cases.filter(({ level, source }) => {
      useGlobeStore.getState().initQuality(level, source, false);
      return selectCanDowngrade(useGlobeStore.getState());
    });

    expect(allowed).toEqual([{ level: 'high', source: 'auto' }]);
  });

  it('is false before detection', () => {
    const state = useGlobeStore.getState();

    const canDowngrade = selectCanDowngrade(state);

    expect(canDowngrade).toBe(false);
  });
});

describe('useGlobeStore card', () => {
  it('shows the default plaque and hat without a card', () => {
    // Act
    const state = useGlobeStore.getState();

    // Assert
    expect(state.card).toBeNull();
    expect(state.isRecipient).toBe(false);
    expect(selectPlaqueText(state)).toBe(DEFAULT_PLAQUE_TEXT);
    expect(selectHatColor(state)).toBe(DEFAULT_HAT_COLOR);
  });

  it('shows a received card on the plaque and the hat', () => {
    // Arrange
    const card = makeCard();

    // Act
    useGlobeStore.getState().initRecipient(card);
    const state = useGlobeStore.getState();

    // Assert
    expect(state.isRecipient).toBe(true);
    expect(selectPlaqueText(state)).toBe(card.to);
    expect(selectHatColor(state)).toBe(hatColorOf(card.hat));
  });

  it('opens the editor on an empty draft and keeps it on reopen', () => {
    // Arrange
    const draft = makeCard();

    // Act
    useGlobeStore.getState().openEditor();
    const opened = useGlobeStore.getState();
    opened.setCard(draft);
    opened.closeEditor();
    useGlobeStore.getState().openEditor();
    const reopened = useGlobeStore.getState();

    // Assert
    expect(opened.card).toEqual(EMPTY_CARD);
    expect(reopened.isEditorOpen).toBe(true);
    expect(reopened.card).toEqual(draft);
  });

  it('previews a draft hat at once', () => {
    // Arrange
    const hat = faker.number.int({ min: 0, max: HAT_COLORS.length - 1 });

    // Act
    useGlobeStore.getState().setCard({ ...EMPTY_CARD, hat });

    // Assert
    expect(selectHatColor(useGlobeStore.getState())).toBe(HAT_COLORS[hat]);
  });

  it('falls back to the default plaque while the name is blank', () => {
    // Act
    useGlobeStore.getState().setCard({ ...makeCard(), to: '   ' });

    // Assert
    expect(selectPlaqueText(useGlobeStore.getState())).toBe(
      DEFAULT_PLAQUE_TEXT,
    );
  });
});
