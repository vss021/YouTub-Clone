import { Router } from 'express';
import { createLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import {
  channelSchema,
  channelVideosSchema,
  commentsSchema,
  searchSchema,
  suggestionsSchema,
  trendingSchema,
  videoSchema,
} from './youtube.schemas.js';
import { SEARCH_TOKEN_PREFIX } from './youtube.service.js';

export function createYouTubeRouter({ service, searchLimitPerHour }) {
  const router = Router();

  const send = (load, maxAgeSeconds) => async (req, res) => {
    const data = await load(req.input);
    res.set('Cache-Control', `public, max-age=${maxAgeSeconds}`).json({ data });
  };

  // One limiter for everything that costs 100 quota units.
  const searchLimiter = createLimiter({
    windowMs: 60 * 60 * 1000,
    limit: searchLimitPerHour,
    message: 'You have searched a lot in the last hour. Try again later.',
    skip: (req) =>
      req.path === '/videos/trending' && !req.input.pageToken?.startsWith(SEARCH_TOKEN_PREFIX),
  });

  router.get('/categories', send(service.getCategories, 3600));
  router.get(
    '/videos/trending',
    validate(trendingSchema),
    searchLimiter,
    send(service.getTrending, 300),
  );
  router.get('/videos/:videoId', validate(videoSchema), send(service.getVideo, 300));
  router.get('/videos/:videoId/comments', validate(commentsSchema), send(service.getComments, 300));
  router.get('/channels/:channelId', validate(channelSchema), send(service.getChannel, 300));
  router.get(
    '/channels/:channelId/videos',
    validate(channelVideosSchema),
    send(service.getChannelVideos, 300),
  );
  router.get('/search', validate(searchSchema), searchLimiter, send(service.search, 300));
  router.get('/suggestions', validate(suggestionsSchema), send(service.getSuggestions, 3600));

  return router;
}
