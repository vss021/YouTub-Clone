import { describe, expect, it, vi } from 'vitest';
import { makeVideo, videoId } from '../test/testUtils.jsx';
import { addToHistory, clearList, toggleLiked, toggleSubscription } from './librarySlice.js';
import { LIBRARY_KEY, UI_KEY } from './persistence.js';
import { createStore } from './store.js';
import { toggleTheme } from './uiSlice.js';

const legacyVideo = (n) => ({
  id: videoId(n),
  snippet: {
    title: `Old ${n}`,
    channelId: 'UC1',
    channelTitle: 'Old channel',
    thumbnails: { high: { url: 'https://i.ytimg.com/a.jpg' } },
  },
  contentDetails: { duration: 'PT5S' },
  statistics: { viewCount: '12' },
});
const ids = (list) => list.map((item) => item.id);

describe('library store', () => {
  it('survives a reload', () => {
    const store = createStore();
    store.dispatch(toggleLiked(makeVideo(1)));
    store.dispatch(toggleSubscription({ id: 'UC1', title: 'One', avatar: null }));
    store.dispatch(toggleTheme());
    const reloaded = createStore().getState();
    expect(ids(reloaded.library.liked)).toEqual([videoId(1)]);
    expect(ids(reloaded.library.subscriptions)).toEqual(['UC1']);
    expect(reloaded.ui.theme).toBe('light');
  });

  it('moves a rewatched video to the top of history without repeating it', () => {
    const store = createStore();
    [1, 2, 1].forEach((n) => store.dispatch(addToHistory(makeVideo(n))));
    expect(ids(store.getState().library.history)).toEqual([videoId(1), videoId(2)]);
  });

  it('limits the history length', () => {
    const store = createStore();
    for (let n = 0; n < 205; n++) store.dispatch(addToHistory(makeVideo(n)));
    expect(store.getState().library.history).toHaveLength(200);
  });

  it.each(['not json', 'null', '[]', '{"version":1,"data":{"liked":5}}', '"text"'])(
    'starts empty from corrupt data: %s',
    (saved) => {
      localStorage.setItem(LIBRARY_KEY, saved);
      localStorage.setItem(UI_KEY, saved);
      const state = createStore().getState();
      expect(state.library.liked).toEqual([]);
      expect(state.ui).toEqual({ theme: 'dark', sidebarOpen: true });
    },
  );

  it('keeps good entries and drops broken or unsafe ones', () => {
    const liked = [
      null,
      { id: 'bad' },
      makeVideo(1, { thumbnail: 'javascript:alert(1)' }),
      makeVideo(1),
      makeVideo(2),
    ];
    localStorage.setItem(LIBRARY_KEY, JSON.stringify({ version: 1, data: { liked } }));
    const { library } = createStore().getState();
    expect(ids(library.liked)).toEqual([videoId(1), videoId(2)]);
    expect(library.liked[0].thumbnail).toBeNull();
  });

  it('migrates lists saved by the first version of the app', () => {
    localStorage.setItem('liked', JSON.stringify([legacyVideo(1), {}, legacyVideo(2)]));
    localStorage.setItem('history', 'corrupt');
    const { library } = createStore().getState();
    expect(ids(library.liked)).toEqual([videoId(2), videoId(1)]);
    expect(library.liked[0]).toMatchObject({ title: 'Old 2', viewCount: 12, duration: 'PT5S' });
    expect(localStorage.getItem('liked')).toBeNull();
    expect(ids(createStore().getState().library.liked)).toEqual([videoId(2), videoId(1)]);
  });

  it('keeps working when storage is full', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const storage = {
      getItem: () => null,
      setItem: () => {
        throw new DOMException('full', 'QuotaExceededError');
      },
      removeItem: () => {},
    };
    const store = createStore(storage);
    store.dispatch(toggleLiked(makeVideo(1)));
    expect(store.getState().library.liked).toHaveLength(1);
  });

  it('picks up changes from another tab', () => {
    const [first, second] = [createStore(), createStore()];
    first.dispatch(toggleLiked(makeVideo(1)));
    window.dispatchEvent(new StorageEvent('storage', { key: LIBRARY_KEY }));
    expect(ids(second.getState().library.liked)).toEqual([videoId(1)]);
    second.dispatch(clearList('liked'));
    window.dispatchEvent(new StorageEvent('storage', { key: LIBRARY_KEY }));
    expect(first.getState().library.liked).toEqual([]);
  });
});
