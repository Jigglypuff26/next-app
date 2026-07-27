import { afterEach, describe, expect, it } from 'vitest';

import { getLocalStorage, removeLocalStorage, setLocalStorage } from './local-storage';

describe('local-storage', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('setLocalStorage serializes and stores the value under the given key', () => {
    setLocalStorage('user', { name: 'Max' });

    expect(localStorage.getItem('user')).toBe(JSON.stringify({ name: 'Max' }));
  });

  it('getLocalStorage returns null when the key does not exist', () => {
    expect(getLocalStorage('missing')).toBeNull();
  });

  it('getLocalStorage parses and returns the stored value', () => {
    setLocalStorage('user', { name: 'Max' });

    expect(getLocalStorage('user')).toEqual({ name: 'Max' });
  });

  it('removeLocalStorage deletes the key', () => {
    setLocalStorage('user', { name: 'Max' });
    removeLocalStorage('user');

    expect(getLocalStorage('user')).toBeNull();
  });
});
