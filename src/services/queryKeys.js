export const queryKeys = {
  categories: () => ['categories'],
  trending: (categoryId) => ['videos', 'trending', categoryId ?? 'all'],
  search: (filters) => ['videos', 'search', filters],
  video: (videoId) => ['video', videoId],
  comments: (videoId) => ['comments', videoId],
  channel: (channelId) => ['channel', channelId],
  channelVideos: (channelId) => ['videos', 'channel', channelId],
  suggestions: (query) => ['suggestions', query],
};
