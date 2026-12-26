const withParams = (path, params) => `${path}?${new URLSearchParams(params)}`;

export const watchPath = (videoId) => withParams('/watch', { v: videoId });
export const channelPath = (channelId) => withParams('/profile', { cId: channelId });
export const resultsPath = (query) => withParams('/results', { search_query: query });
export const explorePath = (topic) => withParams('/explore', { sq: topic });

export const youtubeUrl = (videoId) =>
  `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;

export const embedUrl = (videoId, params) =>
  `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?${new URLSearchParams(params)}`;

export const isVideoId = (value) => /^[A-Za-z0-9_-]{11}$/.test(value ?? '');
