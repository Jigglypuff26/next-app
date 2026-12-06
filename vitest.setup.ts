/* global jsdom */
import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';
import type {} from 'vitest/jsdom';

// Node can expose its own localStorage in the test worker. Use the DOM's storage.
vi.stubGlobal('localStorage', jsdom.window.localStorage);
