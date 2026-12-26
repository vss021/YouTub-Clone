import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

// Pages load on demand, and the first import can be slow on a busy machine.
configure({ asyncUtilTimeout: 5000 });

// jsdom has no modal dialogs, scrolling, media queries or intersection observer.
HTMLDialogElement.prototype.showModal = function showModal() {
  this.open = true;
};
HTMLDialogElement.prototype.close = function close() {
  this.open = false;
};
window.scrollTo = () => {};

beforeEach(() => {
  window.matchMedia = (query) => ({ matches: query.includes('min-width'), media: query });
  vi.stubGlobal('fetch', () => Promise.reject(new Error('Unexpected request in a test')));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});
