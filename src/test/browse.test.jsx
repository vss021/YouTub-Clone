import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { apiError, makeVideo, mockApi, pageOf, renderApp } from './testUtils.jsx';

const trending = { '/videos/trending': pageOf([makeVideo(1), makeVideo(2)]) };

describe('home', () => {
  it('shows trending videos and filters them by category', async () => {
    const calls = mockApi({
      '/videos/trending': (params) =>
        params.get('categoryId') === '10' ? pageOf([makeVideo(5)]) : pageOf([makeVideo(1)]),
    });
    const { router } = renderApp('/');
    expect(await screen.findByRole('link', { name: 'Video 1' })).toHaveAttribute(
      'href',
      '/watch?v=video000001',
    );
    expect(screen.getByText(/1\.4K views • 3 days ago/)).toBeInTheDocument();
    await userEvent.click(await screen.findByRole('button', { name: 'Music' }));
    expect(await screen.findByRole('link', { name: 'Video 5' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Music' })).toHaveAttribute('aria-pressed', 'true');
    expect(router.state.location.search).toBe('?category=10');
    expect(calls.some((call) => call.path === '/videos/trending' && call.params.categoryId)).toBe(
      true,
    );
  });

  it('loads the next page on scroll and drops repeated videos', async () => {
    let intersect;
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback) {
          intersect = () => callback([{ isIntersecting: true }]);
        }
        observe() {}
        disconnect() {}
      },
    );
    const calls = mockApi({
      '/videos/trending': (params) =>
        params.get('pageToken') === 'P2'
          ? pageOf([makeVideo(1), makeVideo(2)])
          : pageOf([makeVideo(1)], 'P2'),
    });
    renderApp('/');
    await screen.findByRole('link', { name: 'Video 1' });
    act(() => intersect());
    expect(await screen.findByRole('link', { name: 'Video 2' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Video 1' })).toHaveLength(1);
    expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument();
    expect(calls.filter((call) => call.path === '/videos/trending')).toHaveLength(2);
  });

  it('keeps the loaded videos when the next page fails', async () => {
    mockApi({
      '/videos/trending': (params) =>
        params.get('pageToken')
          ? apiError(503, 'QUOTA_EXCEEDED', 'Resets at midnight.')
          : pageOf([makeVideo(1)], 'P2'),
    });
    renderApp('/');
    await userEvent.click(await screen.findByRole('button', { name: 'Load more' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Resets at midnight.');
    expect(screen.getByRole('link', { name: 'Video 1' })).toBeInTheDocument();
  });

  it('explains a used-up quota and can retry', async () => {
    let failing = true;
    mockApi({
      '/videos/trending': () =>
        failing
          ? apiError(503, 'QUOTA_EXCEEDED', 'Resets at midnight.')
          : pageOf([makeVideo(1)]),
    });
    renderApp('/');
    expect(await screen.findByText('Daily YouTube limit reached')).toBeInTheDocument();
    failing = false;
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: 'Video 1' })).toBeInTheDocument();
  });
});

describe('navigation', () => {
  it('shows a 404 page inside the shell', async () => {
    mockApi();
    renderApp('/no/such/page');
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
  });

  it('marks only the open explore topic as current', async () => {
    const calls = mockApi(trending);
    renderApp('/explore?sq=Music');
    expect(await screen.findByRole('heading', { name: /Music/, level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Music' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Gaming' })).not.toHaveAttribute('aria-current');
    expect(calls.some((call) => call.params.categoryId === '10')).toBe(true);
  });

  it('switches and remembers the theme', async () => {
    mockApi(trending);
    renderApp('/');
    await userEvent.click(await screen.findByRole('button', { name: 'Use light theme' }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(JSON.parse(localStorage.getItem('yt.ui')).theme).toBe('light');
  });

  it('opens the menu as a drawer on small screens and closes it after navigating', async () => {
    window.matchMedia = () => ({ matches: false });
    mockApi(trending);
    renderApp('/');
    await userEvent.click(await screen.findByRole('button', { name: 'Menu' }));
    const drawer = screen.getByRole('dialog', { name: 'Menu' });
    await userEvent.click(within(drawer).getByRole('link', { name: 'History' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(await screen.findByText('No history yet')).toBeInTheDocument();
  });
});

describe('channel', () => {
  it('shows a channel with a single video and lets you subscribe', async () => {
    mockApi({
      '/channels/UC1': {
        id: 'UC1',
        title: 'Tiny channel',
        handle: '@tiny',
        description: '',
        avatar: null,
        subscriberCount: 12,
        videoCount: 1,
      },
      '/channels/UC1/videos': pageOf([makeVideo(1)]),
    });
    renderApp('/profile?cId=UC1');
    expect(await screen.findByText(/@tiny • 12 subscribers • 1 video/)).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Video 1' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect(screen.getByRole('button', { name: 'Subscribed' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Tiny channel' })).toBeInTheDocument();
  });
});
