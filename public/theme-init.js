try {
  var saved = JSON.parse(localStorage.getItem('yt.ui'));
  if (saved && saved.theme === 'light') document.documentElement.dataset.theme = 'light';
} catch (error) {
  /* Unreadable preferences: keep the default dark theme. */
}
