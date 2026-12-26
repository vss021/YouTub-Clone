import { ApiError } from '../lib/ApiError.js';

const API_BASE = 'https://www.googleapis.com/youtube/v3/';
const SUGGEST_URL = 'https://suggestqueries.google.com/complete/search';
const TIMEOUT_MS = 8000;

const QUOTA_REASONS = new Set(['quotaExceeded', 'dailyLimitExceeded']);
const BUSY_REASONS = new Set(['rateLimitExceeded', 'userRateLimitExceeded']);
const KEY_REASONS = new Set([
  'keyInvalid',
  'keyExpired',
  'accessNotConfigured',
  'ipRefererBlocked',
  'API_KEY_INVALID',
  'SERVICE_DISABLED',
  'API_KEY_SERVICE_BLOCKED',
  'API_KEY_HTTP_REFERRER_BLOCKED',
  'API_KEY_IP_ADDRESS_BLOCKED',
]);

/** Turns a Google error response into an ApiError. `reason` lets callers react to one case. */
function mapUpstreamError(status, body) {
  const reasons = [
    ...(body?.error?.errors ?? []).map((item) => item.reason),
    ...(body?.error?.details ?? []).map((item) => item.reason),
  ].filter(Boolean);
  const has = (set) => reasons.some((reason) => set.has(reason));

  const build = (...args) => {
    const error = new ApiError(...args);
    error.reason = reasons[0];
    // Reason codes only: Google's message can contain the project number.
    error.cause = new Error(`YouTube ${status}: ${reasons.join(', ') || 'no reason given'}`);
    return error;
  };

  if (has(QUOTA_REASONS)) {
    return build(
      503,
      'QUOTA_EXCEEDED',
      'The daily YouTube API limit has been reached. It resets at midnight Pacific time.',
    );
  }
  if (has(BUSY_REASONS) || status === 429) {
    return build(503, 'UPSTREAM_BUSY', 'YouTube is receiving too many requests. Try again shortly.');
  }
  if (has(KEY_REASONS)) {
    return build(502, 'UPSTREAM_AUTH', 'YouTube rejected the API key configured on the server.');
  }
  if (status === 404) return build(404, 'NOT_FOUND', 'YouTube could not find that');
  if (status === 400) return build(400, 'BAD_REQUEST', 'YouTube did not accept that request');
  return build(502, 'UPSTREAM_ERROR', 'YouTube did not respond as expected. Try again.');
}

export const isUnavailable = (error) => error instanceof ApiError && error.status >= 500;

export function createYouTubeClient({ apiKey, fetchImpl = fetch }) {
  async function request(url, headers) {
    try {
      const response = await fetchImpl(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
      return { response, body: await response.json().catch(() => null) };
    } catch (cause) {
      const error = new ApiError(502, 'UPSTREAM_ERROR', 'YouTube could not be reached. Try again.');
      error.cause = cause;
      throw error;
    }
  }

  return {
    async list(resource, params) {
      const url = new URL(resource, API_BASE);
      for (const [name, value] of Object.entries(params)) {
        if (value !== undefined) url.searchParams.set(name, value);
      }
      // A header keeps the key out of URLs, and so out of logs and error messages.
      const { response, body } = await request(url, { 'X-Goog-Api-Key': apiKey });
      if (!response.ok || !body) throw mapUpstreamError(response.status, body);
      return body;
    },

    async suggest(q, regionCode) {
      const url = new URL(SUGGEST_URL);
      url.search = new URLSearchParams({ client: 'firefox', ds: 'yt', gl: regionCode, q });
      const { response, body } = await request(url);
      if (!response.ok || !Array.isArray(body?.[1])) {
        throw new ApiError(502, 'UPSTREAM_ERROR', 'Search suggestions are unavailable.');
      }
      return body[1].filter((item) => typeof item === 'string').slice(0, 10);
    },
  };
}
