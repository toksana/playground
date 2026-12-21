import { faker } from '@faker-js/faker';
import { describe, expect, it } from 'vitest';
import {
  FRAME_MARGIN,
  LANDSCAPE_ASPECT,
  PORTRAIT_ASPECT,
  PORTRAIT_FRAME_MARGIN,
} from './config';
import {
  cameraDistanceToFit,
  frameMargin,
  horizontalHalfTan,
  tiltedHalfHeight,
} from './framing';
import type { FitBox, FitView } from './framing';

const SAMPLES = 200;
const EPSILON = 1e-9;

const randomBox = (): FitBox => ({
  halfHeight: faker.number.float({ min: 0.1, max: 5 }),
  halfWidth: faker.number.float({ min: 0.1, max: 5 }),
  halfDepth: faker.number.float({ min: 0, max: 5 }),
});

const randomView = (): FitView => ({
  fovDeg: faker.number.float({ min: 10, max: 120 }),
  aspect: faker.number.float({ min: 0.3, max: 3 }),
  margin: faker.number.float({ min: 1, max: 1.5 }),
});

const samples = <T>(make: () => T): T[] =>
  Array.from({ length: SAMPLES }, make);

// Half the visible height and width at `distance` in front of the camera.
const viewHalfExtents = (view: FitView, distance: number) => ({
  height: distance * Math.tan((view.fovDeg * Math.PI) / 360),
  width: distance * horizontalHalfTan(view.fovDeg, view.aspect),
});

describe('cameraDistanceToFit', () => {
  it("keeps the box's front face inside the view", () => {
    // Arrange
    const cases = samples(() => ({ box: randomBox(), view: randomView() }));

    // Act
    const fits = cases.map(({ box, view }) => {
      const distance = cameraDistanceToFit(box, view);
      return { box, seen: viewHalfExtents(view, distance - box.halfDepth) };
    });

    // Assert
    fits.forEach(({ box, seen }) => {
      expect(seen.height).toBeGreaterThanOrEqual(box.halfHeight - EPSILON);
      expect(seen.width).toBeGreaterThanOrEqual(box.halfWidth - EPSILON);
    });
  });

  it('touches the box exactly on one side with no margin', () => {
    // Arrange
    const cases = samples(() => ({
      box: randomBox(),
      view: { ...randomView(), margin: 1 },
    }));

    // Act
    const slack = cases.map(({ box, view }) => {
      const distance = cameraDistanceToFit(box, view);
      const seen = viewHalfExtents(view, distance - box.halfDepth);
      return Math.min(seen.height - box.halfHeight, seen.width - box.halfWidth);
    });

    // Assert
    slack.forEach((s) => expect(s).toBeCloseTo(0));
  });

  it('never comes closer in portrait than in landscape', () => {
    // Arrange
    const cases = samples(() => {
      const view = randomView();
      const landscape = faker.number.float({ min: 1, max: 3 });
      return {
        box: randomBox(),
        portrait: { ...view, aspect: 1 / landscape },
        landscape: { ...view, aspect: landscape },
      };
    });

    // Act
    const distances = cases.map(({ box, portrait, landscape }) => ({
      portrait: cameraDistanceToFit(box, portrait),
      landscape: cameraDistanceToFit(box, landscape),
    }));

    // Assert
    distances.forEach(({ portrait, landscape }) =>
      expect(portrait).toBeGreaterThanOrEqual(landscape - EPSILON),
    );
  });

  it('moves back as the margin grows', () => {
    // Arrange
    const cases = samples(() => ({
      box: randomBox(),
      view: randomView(),
      extra: faker.number.float({ min: 0.01, max: 0.5 }),
    }));

    // Act
    const pairs = cases.map(({ box, view, extra }) => ({
      tight: cameraDistanceToFit(box, view),
      loose: cameraDistanceToFit(box, { ...view, margin: view.margin + extra }),
    }));

    // Assert
    pairs.forEach(({ tight, loose }) => expect(loose).toBeGreaterThan(tight));
  });

  it('fits a square box the same either way at aspect 1', () => {
    // Arrange
    const half = faker.number.float({ min: 0.1, max: 5 });
    const view = { ...randomView(), aspect: 1, margin: 1 };
    const box = { halfHeight: half, halfWidth: half, halfDepth: 0 };

    // Act
    const distance = cameraDistanceToFit(box, view);
    const seen = viewHalfExtents(view, distance);

    // Assert
    expect(seen.height).toBeCloseTo(half);
    expect(seen.width).toBeCloseTo(half);
  });
});

describe('tiltedHalfHeight', () => {
  const randomElevation = () =>
    faker.number.float({ min: -Math.PI / 2, max: Math.PI / 2 });

  it('is the plain half height seen level', () => {
    // Arrange
    const box = randomBox();

    // Act
    const half = tiltedHalfHeight(box, 0);

    // Assert
    expect(half).toBeCloseTo(box.halfHeight);
  });

  it('covers every corner of the box side section for random elevations', () => {
    // Arrange
    const cases = samples(() => ({
      box: randomBox(),
      elevation: randomElevation(),
    }));

    // Act
    // Each corner (±depth, ±height) of the side section, projected onto the
    // camera's up axis when it looks down by `elevation`.
    const reaches = cases.map(({ box, elevation }) => {
      const corners = [-1, 1].flatMap((z) =>
        [-1, 1].map(
          (y) =>
            y * box.halfHeight * Math.cos(elevation) -
            z * box.halfDepth * Math.sin(elevation),
        ),
      );
      return {
        reach: Math.max(...corners.map(Math.abs)),
        half: tiltedHalfHeight(box, elevation),
      };
    });

    // Assert
    reaches.forEach(({ reach, half }) => expect(half).toBeCloseTo(reach));
  });
});

describe('frameMargin', () => {
  it('never drops below 1 and never shrinks as the screen widens', () => {
    // Arrange
    const aspects = samples(() =>
      faker.number.float({ min: 0.2, max: 4 }),
    ).sort((a, b) => a - b);

    // Act
    const margins = aspects.map(frameMargin);

    // Assert
    expect(Math.min(...margins)).toBeGreaterThanOrEqual(1);
    margins.slice(1).forEach((margin, i) => {
      expect(margin).toBeGreaterThanOrEqual(margins[i] - EPSILON);
    });
  });

  it('is tight on upright screens and roomy on wide ones', () => {
    // Arrange
    const portrait = faker.number.float({ min: 0.2, max: PORTRAIT_ASPECT });
    const landscape = faker.number.float({ min: LANDSCAPE_ASPECT, max: 4 });

    // Act
    const [tight, roomy] = [frameMargin(portrait), frameMargin(landscape)];

    // Assert
    expect(tight).toBeCloseTo(PORTRAIT_FRAME_MARGIN);
    expect(roomy).toBeCloseTo(FRAME_MARGIN);
    expect(tight).toBeLessThan(roomy);
  });

  it('blends halfway between the two aspects', () => {
    // Arrange
    const middle = (PORTRAIT_ASPECT + LANDSCAPE_ASPECT) / 2;

    // Act
    const margin = frameMargin(middle);

    // Assert
    expect(margin).toBeCloseTo((PORTRAIT_FRAME_MARGIN + FRAME_MARGIN) / 2);
  });
});
