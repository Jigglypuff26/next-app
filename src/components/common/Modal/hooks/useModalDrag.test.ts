import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useModalDrag } from './useModalDrag';

const setWindowSize = (width: number, height: number) => {
  vi.stubGlobal('innerWidth', width);
  vi.stubGlobal('innerHeight', height);
};

const dimensions = { width: 400, height: 300 };

describe('useModalDrag', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sets isDragging and activeId on drag start', () => {
    setWindowSize(1000, 800);
    const setPosition = vi.fn();
    const { result } = renderHook(() =>
      useModalDrag({
        position: { x: 0, y: 0 },
        setPosition,
        modalDimensions: dimensions,
        modalSize: dimensions,
      })
    );

    act(() => {
      result.current.handleDragStart({ active: { id: 'modal' } } as never);
    });

    expect(result.current.isDragging).toBe(true);
    expect(result.current.activeId).toBe('modal');
  });

  it('reflects an in-bounds drag delta in constrainedPosition without calling setPosition', () => {
    setWindowSize(1000, 800);
    const setPosition = vi.fn();
    const { result } = renderHook(() =>
      useModalDrag({
        position: { x: 0, y: 0 },
        setPosition,
        modalDimensions: dimensions,
        modalSize: dimensions,
      })
    );

    act(() => {
      result.current.handleDragMove({ delta: { x: 50, y: 20 } } as never);
    });

    expect(result.current.constrainedPosition).toEqual({ x: 50, y: 20 });
    expect(setPosition).not.toHaveBeenCalled();
  });

  it('clamps the final position on drag end and calls setPosition', () => {
    setWindowSize(1000, 800);
    // maxOffsetX = (1000 - 400) / 2 = 300, maxOffsetY = (800 - 300) / 2 = 250
    const setPosition = vi.fn();
    const { result } = renderHook(() =>
      useModalDrag({
        position: { x: 0, y: 0 },
        setPosition,
        modalDimensions: dimensions,
        modalSize: dimensions,
      })
    );

    act(() => {
      result.current.handleDragEnd({ delta: { x: 5000, y: 5000 } } as never);
    });

    expect(setPosition).toHaveBeenCalledWith({ x: 300, y: 250 });
    expect(result.current.isDragging).toBe(false);
    expect(result.current.activeId).toBeNull();
  });
});
