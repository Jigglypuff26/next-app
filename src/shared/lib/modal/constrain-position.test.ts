import { describe, expect, it, afterEach, vi } from 'vitest';

import { constrainPosition } from './constrain-position';

const setWindowSize = (width: number, height: number) => {
  vi.stubGlobal('innerWidth', width);
  vi.stubGlobal('innerHeight', height);
};

describe('constrainPosition', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the position unchanged when dimensions.width is 0', () => {
    const position = { x: 50, y: 50 };
    const result = constrainPosition({
      position,
      dimensions: { width: 0, height: 400 },
      size: { width: 0, height: 300 },
    });

    expect(result).toEqual(position);
  });

  it('returns the position unchanged when dimensions.height is 0', () => {
    const position = { x: 50, y: 50 };
    const result = constrainPosition({
      position,
      dimensions: { width: 400, height: 0 },
      size: { width: 300, height: 0 },
    });

    expect(result).toEqual(position);
  });

  it('falls back to size and clamps against it when dimensions are 0', () => {
    setWindowSize(1000, 800);
    // dimensions is {0,0} so width/height fall back to size {400,300}
    // maxOffsetX = (1000 - 400) / 2 = 300, maxOffsetY = (800 - 300) / 2 = 250
    const result = constrainPosition({
      position: { x: 1000, y: 1000 },
      dimensions: { width: 0, height: 0 },
      size: { width: 400, height: 300 },
    });

    expect(result).toEqual({ x: 300, y: 250 });
  });

  it('keeps a position that is already within bounds', () => {
    setWindowSize(1000, 800);

    const result = constrainPosition({
      position: { x: 10, y: -10 },
      dimensions: { width: 400, height: 300 },
      size: { width: 400, height: 300 },
    });

    expect(result).toEqual({ x: 10, y: -10 });
  });

  it('clamps a position that overflows the right/bottom edge', () => {
    setWindowSize(1000, 800);
    // maxOffsetX = (1000 - 400) / 2 = 300, maxOffsetY = (800 - 300) / 2 = 250
    const result = constrainPosition({
      position: { x: 9999, y: 9999 },
      dimensions: { width: 400, height: 300 },
      size: { width: 400, height: 300 },
    });

    expect(result).toEqual({ x: 300, y: 250 });
  });

  it('clamps a position that overflows the left/top edge', () => {
    setWindowSize(1000, 800);

    const result = constrainPosition({
      position: { x: -9999, y: -9999 },
      dimensions: { width: 400, height: 300 },
      size: { width: 400, height: 300 },
    });

    expect(result).toEqual({ x: -300, y: -250 });
  });

  it('produces a negative max offset when the modal is bigger than the window', () => {
    setWindowSize(300, 200);
    // maxOffsetX = (300 - 400) / 2 = -50 -> Math.max(50, Math.min(-50, x)) always yields 50
    const result = constrainPosition({
      position: { x: 0, y: 0 },
      dimensions: { width: 400, height: 300 },
      size: { width: 400, height: 300 },
    });

    expect(result).toEqual({ x: 50, y: 50 });
  });
});
