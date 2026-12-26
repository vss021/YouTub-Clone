import { z } from 'zod';

const pageToken = z
  .string()
  .regex(/^[A-Za-z0-9_\-=.]{1,300}$/, 'is not a valid page token')
  .optional();
const videoId = z.string().regex(/^[A-Za-z0-9_-]{11}$/, 'is not a valid video id');
const channelId = z.string().regex(/^UC[A-Za-z0-9_-]{22}$/, 'is not a valid channel id');
const query = (max) =>
  z
    .string()
    .transform((value) => value.trim().replace(/\s+/g, ' '))
    .pipe(z.string().min(1, 'is required').max(max, `must be ${max} characters or fewer`));

export const trendingSchema = z.object({
  categoryId: z.string().regex(/^\d{1,3}$/, 'is not a valid category id').optional(),
  pageToken,
});

export const videoSchema = z.object({ videoId });
export const commentsSchema = z.object({ videoId, pageToken });
export const channelSchema = z.object({ channelId });
export const channelVideosSchema = z.object({ channelId, pageToken });
export const suggestionsSchema = z.object({ q: query(100) });

export const searchSchema = z.object({
  q: query(150),
  order: z.enum(['relevance', 'date', 'viewCount', 'rating']).default('relevance'),
  duration: z.enum(['any', 'short', 'medium', 'long']).default('any'),
  uploaded: z.enum(['any', 'today', 'week', 'month', 'year']).default('any'),
  pageToken,
});
