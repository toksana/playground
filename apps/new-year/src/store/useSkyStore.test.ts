import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';
import { QUALITY_LEVELS } from '@/lib/quality/presets';
import { makeStroke, makeStrokes } from '@/lib/drawing/testFactories';
import {
  selectCanDowngrade,
  selectCanLaunch,
  selectHasDrawing,
  useSkyStore,
} from './useSkyStore';

const initialState = useSkyStore.getInitialState();

beforeEach(() => {
  useSkyStore.setState(initialState, true);
});

describe('useSkyStore', () => {
  it('starts without a quality level or backend', () => {
    const { quality, backend } = useSkyStore.getState();

    expect(quality).toBeNull();
    expect(backend).toBeNull();
  });

  it('stores the detected quality with its source and pointer type', () => {
    const level = faker.helpers.arrayElement(QUALITY_LEVELS);
    const isCoarsePointer = faker.datatype.boolean();

    useSkyStore.getState().initQuality(level, 'param', isCoarsePointer);

    const state = useSkyStore.getState();
    expect(state.quality).toBe(level);
    expect(state.qualitySource).toBe('param');
    expect(state.isCoarsePointer).toBe(isCoarsePointer);
  });

  it('downgrades auto quality one step and stops at the lowest WebGPU level', () => {
    useSkyStore.getState().initQuality('high', 'auto', false);

    useSkyStore.getState().downgradeQuality();
    const afterFirst = useSkyStore.getState();
    useSkyStore.getState().downgradeQuality();
    const afterSecond = useSkyStore.getState();

    expect(afterFirst.quality).toBe('low');
    expect(afterSecond).toBe(afterFirst);
  });

  it('never downgrades quality pinned by the URL', () => {
    useSkyStore.getState().initQuality('high', 'param', false);
    const before = useSkyStore.getState();

    useSkyStore.getState().downgradeQuality();

    expect(useSkyStore.getState()).toBe(before);
    expect(useSkyStore.getState().quality).toBe('high');
  });

  it('ignores downgrades before detection', () => {
    useSkyStore.getState().downgradeQuality();

    expect(useSkyStore.getState().quality).toBeNull();
  });

  it('switches to the fallback preset when the renderer lands on WebGL', () => {
    const level = faker.helpers.arrayElement(QUALITY_LEVELS);
    useSkyStore.getState().initQuality(level, 'auto', false);

    useSkyStore.getState().setBackend('webgl2');

    const { quality, backend } = useSkyStore.getState();
    expect(quality).toBe('fallback');
    expect(backend).toBe('webgl2');
  });

  it('keeps the preset when the renderer runs on WebGPU', () => {
    const level = faker.helpers.arrayElement(QUALITY_LEVELS);
    useSkyStore.getState().initQuality(level, 'auto', false);

    useSkyStore.getState().setBackend('webgpu');

    const { quality, backend } = useSkyStore.getState();
    expect(quality).toBe(level);
    expect(backend).toBe('webgpu');
  });
});

describe('selectCanDowngrade', () => {
  it('is true only for auto quality that has a lower WebGPU level', () => {
    const cases = QUALITY_LEVELS.flatMap((level) =>
      (['auto', 'param'] as const).map((source) => ({ level, source })),
    );

    const allowed = cases.filter(({ level, source }) => {
      useSkyStore.getState().initQuality(level, source, false);
      return selectCanDowngrade(useSkyStore.getState());
    });

    expect(allowed).toEqual([{ level: 'high', source: 'auto' }]);
  });

  it('is false before detection', () => {
    const state = useSkyStore.getState();

    const canDowngrade = selectCanDowngrade(state);

    expect(canDowngrade).toBe(false);
  });
});

describe('drawing', () => {
  it('starts with an empty pad', () => {
    const state = useSkyStore.getState();

    expect(state.strokes).toEqual([]);
    expect(selectHasDrawing(state)).toBe(false);
  });

  it('adds strokes in order and undoes the last one', () => {
    const [first, second] = [makeStroke(), makeStroke()];

    useSkyStore.getState().addStroke(first);
    useSkyStore.getState().addStroke(second);
    const drawn = useSkyStore.getState().strokes;
    useSkyStore.getState().undo();

    expect(drawn).toEqual([first, second]);
    expect(useSkyStore.getState().strokes).toEqual([first]);
  });

  it('ignores an empty stroke', () => {
    const before = useSkyStore.getState();

    useSkyStore.getState().addStroke([]);

    expect(useSkyStore.getState()).toBe(before);
  });

  it('keeps an empty pad empty on undo', () => {
    useSkyStore.getState().undo();

    expect(useSkyStore.getState().strokes).toEqual([]);
  });

  it('replaces the drawing and clears it', () => {
    const strokes = makeStrokes();
    useSkyStore.getState().addStroke(makeStroke());

    useSkyStore.getState().setStrokes(strokes);
    const replaced = useSkyStore.getState();
    replaced.clear();

    expect(replaced.strokes).toEqual(strokes);
    expect(selectHasDrawing(replaced)).toBe(true);
    expect(useSkyStore.getState().strokes).toEqual([]);
  });
});

describe('salvo', () => {
  it('cannot launch an empty pad', () => {
    const before = useSkyStore.getState();

    before.launch();

    expect(selectCanLaunch(before)).toBe(false);
    expect(useSkyStore.getState()).toBe(before);
  });

  it('keeps the colours a salvo was launched with', () => {
    const [launched, next] = faker.helpers.arrayElements([0, 1, 2], 2);
    useSkyStore.getState().setStrokes(makeStrokes());
    useSkyStore.getState().setPalette(launched);

    useSkyStore.getState().launch();
    useSkyStore.getState().setPalette(next);

    const { palette, salvo } = useSkyStore.getState();
    expect(salvo.palette).toBe(launched);
    expect(palette).toBe(next);
  });

  it('launches a snapshot of the drawing and blocks a second launch', () => {
    const strokes = makeStrokes();
    useSkyStore.getState().setStrokes(strokes);

    useSkyStore.getState().launch();
    const flying = useSkyStore.getState();
    flying.clear();
    flying.launch();

    expect(flying.salvo).toEqual({
      id: 1,
      stage: 'flying',
      strokes,
      palette: 0,
    });
    expect(selectCanLaunch(flying)).toBe(false);
    expect(useSkyStore.getState().salvo).toBe(flying.salvo);
  });

  it('allows the next launch once the salvo fades', () => {
    useSkyStore.getState().setStrokes(makeStrokes());
    useSkyStore.getState().launch();

    useSkyStore.getState().markFading(1);
    const fading = useSkyStore.getState();
    fading.launch();

    expect(fading.salvo.stage).toBe('fading');
    expect(selectCanLaunch(fading)).toBe(true);
    expect(useSkyStore.getState().salvo).toMatchObject({
      id: 2,
      stage: 'flying',
    });
  });

  it('ignores updates from a salvo that was replaced', () => {
    useSkyStore.getState().setStrokes(makeStrokes());
    useSkyStore.getState().launch();
    useSkyStore.getState().markFading(1);
    useSkyStore.getState().launch();

    useSkyStore.getState().markDone(1);

    expect(useSkyStore.getState().salvo).toMatchObject({
      id: 2,
      stage: 'flying',
    });
  });

  it('goes idle when its last spark is gone', () => {
    useSkyStore.getState().setStrokes(makeStrokes());
    useSkyStore.getState().launch();

    useSkyStore.getState().markDone(1);

    expect(useSkyStore.getState().salvo.stage).toBe('idle');
  });
});
