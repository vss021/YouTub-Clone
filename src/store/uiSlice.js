import { createSlice } from '@reduxjs/toolkit';

export const defaultUi = { theme: 'dark', sidebarOpen: true };

const uiSlice = createSlice({
  name: 'ui',
  initialState: defaultUi,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
    },
  },
});

export const { toggleSidebar, toggleTheme } = uiSlice.actions;
export default uiSlice.reducer;
