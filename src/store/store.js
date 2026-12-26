import { configureStore } from '@reduxjs/toolkit';
import libraryReducer, { libraryReplaced } from './librarySlice.js';
import {
  getStorage,
  LIBRARY_KEY,
  loadLibrary,
  loadUi,
  saveLibrary,
  saveUi,
} from './persistence.js';
import uiReducer from './uiSlice.js';

export function createStore(storage = getStorage()) {
  const store = configureStore({
    reducer: { ui: uiReducer, library: libraryReducer },
    preloadedState: { ui: loadUi(storage), library: loadLibrary(storage) },
  });

  let saved = store.getState();
  store.subscribe(() => {
    const state = store.getState();
    if (state.library !== saved.library) saveLibrary(state.library, storage);
    if (state.ui !== saved.ui) saveUi(state.ui, storage);
    saved = state;
  });

  // Fires only for changes made in other tabs, so tabs do not overwrite each other.
  window.addEventListener('storage', ({ key }) => {
    if (key !== LIBRARY_KEY && key !== null) return;
    const library = loadLibrary(storage);
    saved = { ...saved, library };
    store.dispatch(libraryReplaced(library));
  });

  return store;
}
