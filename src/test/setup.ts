import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Radix components used by party forms observe element size in jsdom.
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver ??= ResizeObserverMock as unknown as typeof ResizeObserver;

afterEach(() => {
  cleanup();
  document.cookie = 'veyro_csrf=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
});
