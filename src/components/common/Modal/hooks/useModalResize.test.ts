import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useModalResize } from './useModalResize';

const setWindowSize = (width: number, height: number) => {
  vi.stubGlobal('innerWidth', width);
  vi.stubGlobal('innerHeight', height);
};

const makeModalRef = (width: number, height: number) => ({
  current: {
    getBoundingClientRect: () => ({ width, height }),
  } as unknown as HTMLDivElement,
});

const fireWindowEvent = (type: string, init: Partial<MouseEvent>) => {
  const event = new MouseEvent(type, init as ConstructorParameters<typeof MouseEvent>[1]);
  act(() => {
    window.dispatchEvent(event);
  });
};

describe('useModalResize', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('starts resizing and records the start rect on handleResizeStart', () => {
    setWindowSize(1000, 800);
    const modalRef = makeModalRef(400, 300);
    const { result } = renderHook(() =>
      useModalResize({
        modalRef,
        modalDimensions: { width: 400, height: 300 },
        setModalDimensions: vi.fn(),
        position: { x: 0, y: 0 },
        setPosition: vi.fn(),
        modalSize: { width: 400, height: 300 },
      })
    );

    act(() => {
      result.current.handleResizeStart({
        preventDefault: vi.fn(),
        stopPropagation: vi.fn(),
        clientX: 100,
        clientY: 100,
      } as never);
    });

    expect(result.current.isResizing).toBe(true);
  });

  it('grows dimensions and compensates position by half the delta on mousemove', () => {
    setWindowSize(1000, 800);
    const modalRef = makeModalRef(400, 300);
    const setModalDimensions = vi.fn();
    const setPosition = vi.fn();
    const { result } = renderHook(() =>
      useModalResize({
        modalRef,
        modalDimensions: { width: 400, height: 300 },
        setModalDimensions,
        position: { x: 0, y: 0 },
        setPosition,
        modalSize: { width: 400, height: 300 },
      })
    );

    act(() => {
      result.current.handleResizeStart({
        preventDefault: vi.fn(),
        stopPropagation: vi.fn(),
        clientX: 100,
        clientY: 100,
      } as never);
    });

    fireWindowEvent('mousemove', { clientX: 150, clientY: 130 });

    // deltaX = 50, deltaY = 30 -> newWidth = 450, newHeight = 330
    expect(setModalDimensions).toHaveBeenCalledWith({ width: 450, height: 330 });
    // widthDelta/2 = 25, heightDelta/2 = 15, applied to the start position (0, 0)
    expect(setPosition).toHaveBeenCalledWith({ x: 25, y: 15 });
  });

  it('clamps the new size to the configured min/max bounds', () => {
    setWindowSize(1000, 800); // maxWidth = 900, maxHeight = 720
    const modalRef = makeModalRef(400, 300);
    const setModalDimensions = vi.fn();
    const { result } = renderHook(() =>
      useModalResize({
        modalRef,
        modalDimensions: { width: 400, height: 300 },
        setModalDimensions,
        position: { x: 0, y: 0 },
        setPosition: vi.fn(),
        modalSize: { width: 400, height: 300 },
      })
    );

    act(() => {
      result.current.handleResizeStart({
        preventDefault: vi.fn(),
        stopPropagation: vi.fn(),
        clientX: 0,
        clientY: 0,
      } as never);
    });

    // huge positive delta should clamp to maxWidth/maxHeight
    fireWindowEvent('mousemove', { clientX: 5000, clientY: 5000 });
    expect(setModalDimensions).toHaveBeenCalledWith({ width: 900, height: 720 });

    setModalDimensions.mockClear();

    // huge negative delta should clamp to minWidth/minHeight
    fireWindowEvent('mousemove', { clientX: -5000, clientY: -5000 });
    expect(setModalDimensions).toHaveBeenCalledWith({ width: 300, height: 200 });
  });

  it('stops resizing on mouseup and flips justFinishedResizingRef for 100ms', () => {
    vi.useFakeTimers();
    setWindowSize(1000, 800);
    const modalRef = makeModalRef(400, 300);
    const { result } = renderHook(() =>
      useModalResize({
        modalRef,
        modalDimensions: { width: 400, height: 300 },
        setModalDimensions: vi.fn(),
        position: { x: 0, y: 0 },
        setPosition: vi.fn(),
        modalSize: { width: 400, height: 300 },
      })
    );

    act(() => {
      result.current.handleResizeStart({
        preventDefault: vi.fn(),
        stopPropagation: vi.fn(),
        clientX: 0,
        clientY: 0,
      } as never);
    });

    act(() => {
      window.dispatchEvent(new MouseEvent('mouseup'));
    });

    expect(result.current.isResizing).toBe(false);
    expect(result.current.justFinishedResizingRef.current).toBe(true);

    act(() => {
      vi.advanceTimersByTime(100);
    });

    expect(result.current.justFinishedResizingRef.current).toBe(false);
  });
});
