import { ApiError } from '../lib/ApiError.js';
import { isUnavailable } from './youtube.client.js';
import { toChannel, toComment, toVideo } from './youtube.mappers.js';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const TTL = {
  trending: 15 * MINUTE,
  search: 60 * MINUTE,
  video: 10 * MINUTE,
  channel: 6 * HOUR,
  avatar: 24 * HOUR,
  comments: 10 * MINUTE,
  categories: 24 * HOUR,
  suggestions: 6 * HOUR,
};

const PAGE_SIZE = 15;
const COMMENTS_PAGE_SIZE = 30;
const VIDEO_PARTS = 'snippet,contentDetails,statistics';

/**
 * Some categories have no trending chart, so they fall back to a search.
 * The prefix marks page tokens that belong to that search. A search costs 100
 * quota units instead of 1, so the router rate limits these tokens as searches.
 */
export const SEARCH_TOKEN_PREFIX = 's.';

const UPLOADED_WITHIN_DAYS = { today: 1, week: 7, month: 30, year: 365 };

export function createYouTubeService({ client, cache, regionCode, now = Date.now }) {
  const cached = (key, ttl, load) =>
    cache.wrap(key.join('|'), ttl, load, { canServeStale: isUnavailable });

  /** One channels.list call for the whole page instead of one per video card. */
  async function getAvatars(videoItems) {
    const avatars = new Map();
    const missing = new Set();
    for (const { snippet } of videoItems) {
      const id = snippet?.channelId;
      if (!id) continue;
      const url = cache.get(`avatar|${id}`);
      if (url === undefined) missing.add(id);
      else avatars.set(id, url);
    }
    if (missing.size > 0) {
      try {
        const { items = [] } = await client.list('channels', {
          part: 'snippet',
          id: [...missing].join(','),
          maxResults: 50,
        });
        for (const item of items) {
          const { avatar } = toChannel(item);
          avatars.set(item.id, avatar);
          cache.set(`avatar|${item.id}`, avatar, TTL.avatar);
        }
      } catch (error) {
        // Avatars are decoration: a page of videos is still useful without them.
        if (!isUnavailable(error)) throw error;
      }
    }
    return avatars;
  }

  async function toVideos(items) {
    const avatars = await getAvatars(items);
    return items.map((item) => toVideo(item, { avatars }));
  }

  /** search.list and playlistItems.list lack durations and counts, so look the ids up. */
  async function videosByIds(ids) {
    if (ids.length === 0) return [];
    const { items = [] } = await client.list('videos', { part: VIDEO_PARTS, id: ids.join(',') });
    const byId = new Map(items.map((item) => [item.id, item]));
    return toVideos(ids.map((id) => byId.get(id)).filter(Boolean));
  }

  async function searchVideos(params) {
    const { items = [], nextPageToken = null } = await client.list('search', {
      part: 'id',
      type: 'video',
      maxResults: PAGE_SIZE,
      regionCode,
      ...params,
    });
    const ids = [...new Set(items.map((item) => item.id?.videoId).filter(Boolean))];
    return { items: await videosByIds(ids), nextPageToken };
  }

  function getCategories() {
    return cached(['categories'], TTL.categories, async () => {
      const { items = [] } = await client.list('videoCategories', { part: 'snippet', regionCode });
      return items
        .filter((item) => item.snippet?.assignable)
        .map((item) => ({ id: item.id, title: item.snippet.title }));
    });
  }

  async function getTrendingChart(videoCategoryId, pageToken) {
    const { items = [], nextPageToken = null } = await client.list('videos', {
      part: VIDEO_PARTS,
      chart: 'mostPopular',
      maxResults: PAGE_SIZE,
      regionCode,
      videoCategoryId,
      pageToken,
    });
    return { items: await toVideos(items), nextPageToken };
  }

  async function searchCategory(category, pageToken) {
    const page = await searchVideos({
      q: category.title,
      videoCategoryId: category.id,
      pageToken,
    });
    return {
      ...page,
      nextPageToken: page.nextPageToken && SEARCH_TOKEN_PREFIX + page.nextPageToken,
    };
  }

  return {
    getCategories,

    async getTrending({ categoryId, pageToken }) {
      // Checking against the known list also bounds how many searches the fallback can cause.
      const category =
        categoryId && (await getCategories()).find((item) => item.id === categoryId);
      if (categoryId && !category) throw ApiError.notFound('No such category');

      return cached(['trending', categoryId, pageToken], TTL.trending, async () => {
        if (pageToken?.startsWith(SEARCH_TOKEN_PREFIX)) {
          if (!category) throw new ApiError(400, 'BAD_REQUEST', 'Page token needs a category');
          return searchCategory(category, pageToken.slice(SEARCH_TOKEN_PREFIX.length));
        }
        try {
          const page = await getTrendingChart(categoryId, pageToken);
          if (page.items.length > 0 || !category || pageToken) return page;
        } catch (error) {
          const chartMissing = error.status === 404 || error.status === 400;
          if (!category || pageToken || !chartMissing) throw error;
        }
        return searchCategory(category);
      });
    },

    search({ q, order, duration, uploaded, pageToken }) {
      const key = ['search', order, duration, uploaded, pageToken, q.toLowerCase()];
      return cached(key, TTL.search, () => {
        const days = UPLOADED_WITHIN_DAYS[uploaded];
        return searchVideos({
          q,
          order,
          videoDuration: duration,
          publishedAfter: days && new Date(now() - days * 24 * HOUR).toISOString(),
          pageToken,
        });
      });
    },

    getVideo({ videoId }) {
      return cached(['video', videoId], TTL.video, async () => {
        const { items = [] } = await client.list('videos', { part: VIDEO_PARTS, id: videoId });
        if (!items[0]) throw ApiError.notFound('This video is unavailable');
        const avatars = await getAvatars(items);
        return toVideo(items[0], { avatars, fullDescription: true });
      });
    },

    getComments({ videoId, pageToken }) {
      return cached(['comments', videoId, pageToken], TTL.comments, async () => {
        try {
          const { items = [], nextPageToken = null } = await client.list('commentThreads', {
            part: 'snippet',
            order: 'relevance',
            textFormat: 'plainText',
            maxResults: COMMENTS_PAGE_SIZE,
            videoId,
            pageToken,
          });
          return { items: items.map(toComment), nextPageToken, disabled: false };
        } catch (error) {
          if (error.reason !== 'commentsDisabled') throw error;
          return { items: [], nextPageToken: null, disabled: true };
        }
      });
    },

    getChannel({ channelId }) {
      return cached(['channel', channelId], TTL.channel, async () => {
        const { items = [] } = await client.list('channels', {
          part: 'snippet,statistics',
          id: channelId,
        });
        if (!items[0]) throw ApiError.notFound('This channel is unavailable');
        return toChannel(items[0]);
      });
    },

    /** Reads the channel's uploads playlist: 1 quota unit, where a search would cost 100. */
    getChannelVideos({ channelId, pageToken }) {
      return cached(['uploads', channelId, pageToken], TTL.trending, async () => {
        try {
          const { items = [], nextPageToken = null } = await client.list('playlistItems', {
            part: 'contentDetails',
            playlistId: channelId.replace(/^UC/, 'UU'),
            maxResults: PAGE_SIZE,
            pageToken,
          });
          const ids = items.map((item) => item.contentDetails?.videoId).filter(Boolean);
          return { items: await videosByIds(ids), nextPageToken };
        } catch (error) {
          // A channel that has never uploaded has no uploads playlist.
          if (error.status !== 404) throw error;
          return { items: [], nextPageToken: null };
        }
      });
    },

    getSuggestions({ q }) {
      return cached(['suggest', q.toLowerCase()], TTL.suggestions, () =>
        client.suggest(q, regionCode),
      );
    },
  };
}
