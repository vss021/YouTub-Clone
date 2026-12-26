import { isVideoId } from '../lib/urls.js';
import { emptyLibrary, toStoredVideo } from './librarySlice.js';
import { defaultUi } from './uiSlice.js';

export const LIBRARY_KEY = 'yt.library';
export const UI_KEY = 'yt.ui';
const VERSION = 1;

/** Keys and raw YouTube objects written by the first version of the app, oldest first. */
const LEGACY_KEYS = { liked: 'liked', watchLater: 'watchLater', history: 'history' };

function readJson(storage, key) {
  try {
    return JSON.parse(storage.getItem(key));
  } catch {
    return null;
  }
}

function writeJson(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    // Storage is full or blocked. The app still works, it just will not remember.
    console.warn(`Could not save ${key}`, error);
    return false;
  }
}

const text = (value) => (typeof value === 'string' ? value : null);
const httpsUrl = (value) => (/^https:\/\//.test(text(value) ?? '') ? value : null);

function cleanVideo(value) {
  if (!isVideoId(text(value?.id)) || !text(value.title)) return null;
  return toStoredVideo({
    id: value.id,
    title: value.title,
    channelId: text(value.channelId),
    channelTitle: text(value.channelTitle) ?? '',
    channelAvatar: httpsUrl(value.channelAvatar),
    publishedAt: text(value.publishedAt),
    thumbnail: httpsUrl(value.thumbnail),
    duration: text(value.duration),
    isLive: value.isLive === true,
    viewCount: typeof value.viewCount === 'number' ? value.viewCount : null,
  });
}

function cleanSubscription(value) {
  if (!text(value?.id) || !text(value.title)) return null;
  return { id: value.id, title: value.title, avatar: httpsUrl(value.avatar) };
}

/** Drops broken and repeated entries instead of failing the whole list. */
function cleanList(list, clean) {
  const byId = new Map();
  for (const entry of Array.isArray(list) ? list : []) {
    const item = clean(entry);
    if (item && !byId.has(item.id)) byId.set(item.id, item);
  }
  return [...byId.values()];
}

export function parseLibrary(saved) {
  const data = saved?.data ?? {};
  return {
    liked: cleanList(data.liked, cleanVideo),
    watchLater: cleanList(data.watchLater, cleanVideo),
    history: cleanList(data.history, cleanVideo),
    subscriptions: cleanList(data.subscriptions, cleanSubscription),
  };
}

function fromLegacyVideo(raw) {
  const { snippet, statistics, contentDetails } = raw ?? {};
  const views = Number(statistics?.viewCount ?? NaN);
  return cleanVideo({
    id: raw?.id,
    title: snippet?.title,
    channelId: snippet?.channelId,
    channelTitle: snippet?.channelTitle,
    publishedAt: snippet?.publishedAt,
    thumbnail: snippet?.thumbnails?.high?.url,
    duration: contentDetails?.duration,
    viewCount: Number.isNaN(views) ? null : views,
  });
}

function migrateLegacyLibrary(storage) {
  const library = { ...emptyLibrary };
  let found = false;
  for (const [list, key] of Object.entries(LEGACY_KEYS)) {
    const saved = readJson(storage, key);
    if (!Array.isArray(saved)) continue;
    found = true;
    library[list] = cleanList([...saved].reverse(), fromLegacyVideo);
  }
  if (found && saveLibrary(library, storage)) {
    // Removed only after the new copy is safe, so clearing history really clears it.
    Object.values(LEGACY_KEYS).forEach((key) => storage.removeItem(key));
  }
  return library;
}

export function saveLibrary(library, storage) {
  return writeJson(storage, LIBRARY_KEY, { version: VERSION, data: library });
}

export function loadLibrary(storage) {
  const saved = readJson(storage, LIBRARY_KEY);
  return saved ? parseLibrary(saved) : migrateLegacyLibrary(storage);
}

export function saveUi(ui, storage) {
  return writeJson(storage, UI_KEY, ui);
}

export function loadUi(storage) {
  const saved = readJson(storage, UI_KEY);
  return {
    theme: saved?.theme === 'light' ? 'light' : defaultUi.theme,
    sidebarOpen:
      typeof saved?.sidebarOpen === 'boolean' ? saved.sidebarOpen : defaultUi.sidebarOpen,
  };
}

/** localStorage itself can throw when a browser blocks site data. */
export function getStorage() {
  try {
    return window.localStorage;
  } catch {
    return { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  }
}
