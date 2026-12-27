import { describe, expect, it } from 'vitest';
import { calmConfig } from './calm';
import { FIREWORK_CONFIG } from './config';
import { advanceClock, startClock } from './salvoClock';
import { burstStart, decayStart, salvoEnd } from './timeline';

describe('calmConfig', () => {
  it('has no force or speed left that could move a spark', () => {
    const { burstSpeed, gravity, windX, turbulence, freeShare, streak } =
      calmConfig(FIREWORK_CONFIG);

    expect([burstSpeed, gravity, windX, turbulence, freeShare, streak]).toEqual(
      [0, 0, 0, 0, 0, 0],
    );
  });

  it('is fully faded in before the drawing starts to fade out', () => {
    const c = calmConfig(FIREWORK_CONFIG);

    expect(c.fadeInSeconds).toBeGreaterThan(0.5);
    expect(burstStart(c) + c.fadeInSeconds).toBeLessThan(decayStart(c));
  });

  it('shows the drawing on the first frame and still ends', () => {
    const c = calmConfig(FIREWORK_CONFIG);
    const step = 1 / 60;
    const frames = Math.ceil(salvoEnd(c) / step) + 1;

    const first = advanceClock(startClock(1), step, c);
    const last = Array.from({ length: frames }).reduce<typeof first>(
      (tick) => advanceClock(tick.clock, step, c),
      first,
    );

    expect(first.events).toEqual(['burst']);
    expect(last.clock.isDone).toBe(true);
  });

  it('leaves the look of the drawing alone', () => {
    const { sparkSize, sparkBrightness, lineSpread, holdSeconds } =
      calmConfig(FIREWORK_CONFIG);

    expect({
      sparkSize,
      sparkBrightness,
      lineSpread,
      holdSeconds,
    }).toEqual({
      sparkSize: FIREWORK_CONFIG.sparkSize,
      sparkBrightness: FIREWORK_CONFIG.sparkBrightness,
      lineSpread: FIREWORK_CONFIG.lineSpread,
      holdSeconds: FIREWORK_CONFIG.holdSeconds,
    });
  });
});
