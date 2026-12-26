import { render } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { vi } from 'vitest';
import { App } from '../app/App.jsx';
import { routes } from '../app/router.jsx';
import { createQueryClient } from '../services/queryClient.js';
import { createStore } from '../store/store.js';

export const videoId = (n) => `video${String(n).padStart(6, '0')}`;

export const makeVideo = (n, overrides) => ({
  id: videoId(n),
  title: `Video ${n}`,
  description: '',
  channelId: 'UCchannel',
  channelTitle: 'A channel',
  channelAvatar: null,
  publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  thumbnail: `https://i.ytimg.com/vi/${videoId(n)}/hqdefault.jpg`,
  duration: 'PT1M5S',
  isLive: false,
  tags: [],
  viewCount: 1422,
  likeCount: 10,
  commentCount: 2,
  ...overrides,
});

export const pageOf = (items, nextPageToken = null) => ({ items, nextPageToken });
export const apiError = (status, code, message) => ({ status, error: { code, message } });

const DEFAULTS = {
  '/categories': [{ id: '10', title: 'Music' }],
  '/suggestions': [],
};

/**
 * Mocks the API. handlers: { '/path': data | (params) => data | apiError() }.
 * Returns the list of requested URLs.
 */
export function mockApi(handlers = {}) {
  const all = { ...DEFAULTS, ...handlers };
  const calls = [];
  vi.stubGlobal('fetch', async (input) => {
    const url = new URL(input, 'http://localhost');
    const path = url.pathname.replace(/^\/api/, '');
    calls.push({ path, params: Object.fromEntries(url.searchParams) });
    const handler = all[path];
    if (handler === undefined) throw new Error(`No mock for ${path}`);
    const result = typeof handler === 'function' ? await handler(url.searchParams) : handler;
    return result?.error
      ? Response.json({ error: result.error }, { status: result.status })
      : Response.json({ data: result });
  });
  return calls;
}

/** Renders the real app at a URL. */
export function renderApp(path = '/') {
  const store = createStore();
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<App store={store} queryClient={createQueryClient()} router={router} />);
  return { store, router };
}
