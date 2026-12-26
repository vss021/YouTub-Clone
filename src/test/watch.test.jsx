import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { addToHistory } from '../store/librarySlice.js';
import { apiError, makeVideo, mockApi, pageOf, renderApp, videoId } from './testUtils.jsx';

const comment = (id, text) => ({
  id,
  author: `@${id}`,
  authorAvatar: null,
  text,
  likeCount: 0,
  publishedAt: null,
});

const api = (video = makeVideo(1), overrides = {}) => ({
  '/videos/trending': pageOf([makeVideo(1), makeVideo(2)]),
  [`/videos/${videoId(1)}`]: video,
  [`/videos/${videoId(1)}/comments`]: { ...pageOf([comment('c1', 'First')]), disabled: false },
  '/channels/UCchannel': { id: 'UCchannel', title: 'A channel', subscriberCount: 500 },
  ...overrides,
});
const url = `/watch?v=${videoId(1)}`;

afterEach(() => vi.useRealTimers());

describe('watch page', () => {
  it('plays the video, shows details and records history', async () => {
    mockApi(api());
    const { store } = renderApp(url);
    expect(await screen.findByRole('heading', { name: 'Video 1', level: 1 })).toBeInTheDocument();
    expect(screen.getByTitle('Player: Video 1').src).toMatch(
      /^https:\/\/www\.youtube-nocookie\.com\/embed\/video000001\?/,
    );
    expect(await screen.findByText('500 subscribers')).toBeInTheDocument();
    expect(await screen.findByText('First')).toBeInTheDocument();
    const upNext = screen.getByRole('complementary', { name: 'More videos' });
    expect(await within(upNext).findByRole('link', { name: 'Video 2' })).toBeInTheDocument();
    expect(within(upNext).queryByRole('link', { name: 'Video 1' })).not.toBeInTheDocument();
    expect(store.getState().library.history.map((video) => video.id)).toEqual([videoId(1)]);
  });

  it('renders markup in comments and descriptions as text and links only http URLs', async () => {
    const description = '<img src=x onerror=alert(1)> see https://example.com/a. javascript:alert(1)';
    mockApi(
      api(makeVideo(1, { description }), {
        [`/videos/${videoId(1)}/comments`]: {
          ...pageOf([comment('c1', '<script>alert(1)</script>')]),
          disabled: false,
        },
      }),
    );
    renderApp(url);
    expect(await screen.findByText('<script>alert(1)</script>')).toBeInTheDocument();
    expect(document.querySelector('img[src="x"]')).toBeNull();
    expect(screen.getByRole('link', { name: 'https://example.com/a' })).toHaveAttribute(
      'href',
      'https://example.com/a',
    );
    expect(document.querySelector('a[href^="javascript"]')).toBeNull();
  });

  it('likes, saves and copies the link', async () => {
    const user = userEvent.setup();
    mockApi(api());
    const { store } = renderApp(url);
    const like = await screen.findByRole('button', { name: /^Like/ });
    await user.click(like);
    expect(like).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Watch later' }));
    expect(store.getState().library.watchLater).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: 'Share' }));
    expect(await navigator.clipboard.readText()).toBe(
      `https://www.youtube.com/watch?v=${videoId(1)}`,
    );
    expect(await screen.findByText('Link copied to clipboard')).toBeInTheDocument();
  });

  it('keeps the player when details fail to load', async () => {
    mockApi(
      api(makeVideo(1), {
        [`/videos/${videoId(1)}`]: apiError(503, 'QUOTA_EXCEEDED', 'Resets at midnight.'),
      }),
    );
    renderApp(url);
    expect(await screen.findByText('Daily YouTube limit reached')).toBeInTheDocument();
    expect(screen.getByTitle('Video player')).toBeInTheDocument();
  });

  it('says when comments are off or the link is wrong', async () => {
    mockApi(
      api(makeVideo(1), {
        [`/videos/${videoId(1)}/comments`]: { ...pageOf([]), disabled: true },
      }),
    );
    const { router } = renderApp(url);
    expect(await screen.findByText('Comments are turned off')).toBeInTheDocument();
    await act(() => router.navigate('/watch?v=../../evil'));
    expect(await screen.findByRole('heading', { name: 'Video not found' })).toBeInTheDocument();
    expect(document.querySelector('iframe')).toBeNull();
  });

  it('runs the chat only while it is open', async () => {
    mockApi(api());
    renderApp(url);
    await screen.findByText('First');
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: 'Show live chat' }));
    const chat = screen.getByRole('region', { name: 'Simulated live chat' });
    act(() => vi.advanceTimersByTime(3000));
    expect(within(chat).getAllByRole('listitem')).toHaveLength(2);
    fireEvent.change(within(chat).getByLabelText('Chat message'), { target: { value: 'Hi all' } });
    fireEvent.click(within(chat).getByRole('button', { name: 'Send' }));
    expect(within(chat).getByText('Hi all')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Hide live chat' }));
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('library pages', () => {
  it('removes one video, then clears the rest after a confirmation', async () => {
    mockApi();
    const { store } = renderApp('/history');
    await screen.findByText('No history yet');
    act(() => [1, 2, 3].forEach((n) => store.dispatch(addToHistory(makeVideo(n)))));

    await userEvent.click(screen.getByRole('button', { name: 'Options for Video 2' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Remove from history' }));
    expect(screen.queryByRole('link', { name: 'Video 2' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Clear history' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(store.getState().library.history).toHaveLength(2);

    await userEvent.click(screen.getByRole('button', { name: 'Clear history' }));
    const dialog = screen.getByRole('dialog', { name: 'Clear history?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Clear history' }));
    await waitFor(() => expect(screen.getByText('No history yet')).toBeInTheDocument());
    expect(store.getState().library.history).toEqual([]);
  });

  it('operates the card menu with the keyboard', async () => {
    mockApi();
    const { store } = renderApp('/history');
    await screen.findByText('No history yet');
    act(() => {
      store.dispatch(addToHistory(makeVideo(1)));
    });
    const trigger = screen.getByRole('button', { name: 'Options for Video 1' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('menuitem', { name: 'Remove from history' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Add to watch later' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
