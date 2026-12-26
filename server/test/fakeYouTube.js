/** Stands in for the YouTube API. Tests never touch the network. */
export const TEST_KEY = 'test-key-that-is-not-real-000000';

export const id = (n) => `video${String(n).padStart(6, '0')}`;
export const channelId = `UC${'a'.repeat(22)}`;

export const rawVideo = (videoId) => ({
  id: videoId,
  snippet: {
    title: `Title ${videoId}`,
    description: 'd'.repeat(1000),
    channelId,
    channelTitle: 'A channel',
    publishedAt: '2026-01-01T00:00:00Z',
    thumbnails: { high: { url: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` } },
    tags: ['one', 'two'],
    liveBroadcastContent: 'none',
  },
  contentDetails: { duration: 'PT1M5S' },
  statistics: { viewCount: '1422' },
});

const googleError = (status, reason) =>
  Response.json(
    { error: { code: status, message: 'secret project 12345', errors: [{ reason }] } },
    { status },
  );

const defaults = {
  videos: (params) =>
    params.get('chart')
      ? { items: [rawVideo(id(1)), rawVideo(id(2))], nextPageToken: 'NEXT' }
      : { items: params.get('id').split(',').map(rawVideo) },
  search: () => ({ items: [{ id: { videoId: id(7) } }], nextPageToken: 'MORE' }),
  channels: (params) => ({
    items: params
      .get('id')
      .split(',')
      .map((channel) => ({
        id: channel,
        snippet: { title: 'A channel', thumbnails: { medium: { url: 'https://yt3.ggpht.com/a' } } },
        statistics: { subscriberCount: '1000', videoCount: '3' },
      })),
  }),
  videoCategories: () => ({
    items: [
      { id: '10', snippet: { title: 'Music', assignable: true } },
      { id: '27', snippet: { title: 'Education', assignable: true } },
      { id: '18', snippet: { title: 'Short Movies', assignable: false } },
    ],
  }),
  playlistItems: () => ({ items: [{ contentDetails: { videoId: id(3) } }] }),
  commentThreads: () => ({
    items: [
      {
        id: 'c1',
        snippet: {
          topLevelComment: {
            snippet: { authorDisplayName: '@ann', textDisplay: '<b>hi</b>', likeCount: 2 },
          },
        },
      },
    ],
  }),
  suggest: (params) => [params.get('q'), ['cats', 'cats and dogs']],
};

export function createFakeYouTube() {
  const calls = [];
  const handlers = { ...defaults };

  return {
    calls,
    countOf: (name) => calls.filter((call) => call.name === name).length,
    lastOf: (name) => calls.findLast((call) => call.name === name),
    on: (name, handler) => {
      handlers[name] = handler;
    },
    fail: (name, status, reason) => {
      handlers[name] = () => googleError(status, reason);
    },
    async fetchImpl(url, { headers } = {}) {
      const { hostname, pathname, searchParams } = new URL(url);
      const name = hostname.startsWith('suggest') ? 'suggest' : pathname.split('/').pop();
      calls.push({ name, params: searchParams, url: String(url), headers });
      const result = await handlers[name](searchParams);
      return result instanceof Response ? result : Response.json(result);
    },
  };
}
