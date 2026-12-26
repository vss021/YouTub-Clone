import { createSlice } from '@reduxjs/toolkit';
import { HISTORY_LIMIT, LIBRARY_LIMIT } from '../config/constants.js';

/** Every list is newest first. */
export const emptyLibrary = { liked: [], watchLater: [], history: [], subscriptions: [] };

/** Keeps what a card shows. Descriptions would fill localStorage quickly. */
export const toStoredVideo = (video) => ({
  id: video.id,
  title: video.title,
  channelId: video.channelId,
  channelTitle: video.channelTitle,
  channelAvatar: video.channelAvatar,
  publishedAt: video.publishedAt,
  thumbnail: video.thumbnail,
  duration: video.duration,
  isLive: video.isLive,
  viewCount: video.viewCount,
});

const without = (list, id) => list.filter((item) => item.id !== id);
const prepend = (list, item, limit) => [item, ...without(list, item.id)].slice(0, limit);
const toggle = (list, item) =>
  list.some(({ id }) => id === item.id) ? without(list, item.id) : prepend(list, item, LIBRARY_LIMIT);

const librarySlice = createSlice({
  name: 'library',
  initialState: emptyLibrary,
  reducers: {
    toggleLiked: (state, { payload }) => {
      state.liked = toggle(state.liked, toStoredVideo(payload));
    },
    toggleWatchLater: (state, { payload }) => {
      state.watchLater = toggle(state.watchLater, toStoredVideo(payload));
    },
    addToHistory: (state, { payload }) => {
      state.history = prepend(state.history, toStoredVideo(payload), HISTORY_LIMIT);
    },
    toggleSubscription: (state, { payload: { id, title, avatar } }) => {
      state.subscriptions = toggle(state.subscriptions, { id, title, avatar });
    },
    /** payload: { list: 'liked' | 'watchLater' | 'history', id } */
    removeVideo: (state, { payload: { list, id } }) => {
      state[list] = without(state[list], id);
    },
    clearList: (state, { payload: list }) => {
      state[list] = [];
    },
    /** Another tab changed the library. */
    libraryReplaced: (state, { payload }) => payload,
  },
});

export const {
  toggleLiked,
  toggleWatchLater,
  addToHistory,
  toggleSubscription,
  removeVideo,
  clearList,
  libraryReplaced,
} = librarySlice.actions;

export const selectIsInList = (list, id) => (state) =>
  state.library[list].some((item) => item.id === id);

export default librarySlice.reducer;
