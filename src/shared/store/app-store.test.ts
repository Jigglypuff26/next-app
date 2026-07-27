import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { APP_LOCAL_STORAGE_NAME, useAppStoreData, useChangeVersion } from './app-store';

describe('app-store', () => {
  afterEach(() => {
    act(() => {
      useChangeVersion()('0');
    });
    localStorage.removeItem(APP_LOCAL_STORAGE_NAME);
  });

  it('has a default version of "0"', () => {
    const { result } = renderHook(() => useAppStoreData());

    expect(result.current.version).toBe('0');
  });

  it('changeVersion updates the version in the store', () => {
    const { result } = renderHook(() => useAppStoreData());

    act(() => {
      useChangeVersion()('2');
    });

    expect(result.current.version).toBe('2');
  });

  it('persists to localStorage under APP_LOCAL_STORAGE_NAME', () => {
    act(() => {
      useChangeVersion()('3');
    });

    const raw = localStorage.getItem(APP_LOCAL_STORAGE_NAME);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw as string).state).toEqual({ version: '3' });
  });
});
