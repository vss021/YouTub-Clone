import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { parseEnv } from '../src/config/env.js';
import { channelId, createFakeYouTube, id, TEST_KEY } from './fakeYouTube.js';

let youtube;
const build = (overrides = {}, options = {}) =>
  createApp({
    env: parseEnv({ NODE_ENV: 'test', YOUTUBE_API_KEY: TEST_KEY, ...overrides }),
    fetchImpl: youtube.fetchImpl,
    ...options,
  });

beforeEach(() => {
  youtube = createFakeYouTube();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe('videos', () => {
  it('returns trimmed trending videos with channel avatars', async () => {
    const { body } = await request(build()).get('/api/videos/trending').expect(200);
    expect(body.data.nextPageToken).toBe('NEXT');
    expect(body.data.items).toHaveLength(2);
    expect(body.data.items[0]).toMatchObject({
      id: id(1),
      channelAvatar: 'https://yt3.ggpht.com/a',
      viewCount: 1422,
      likeCount: null,
      duration: 'PT1M5S',
    });
    expect(body.data.items[0].description).toHaveLength(300);
    expect(youtube.countOf('channels')).toBe(1);
  });

  it('sends the key in a header and never in a URL or response', async () => {
    const response = await request(build()).get('/api/videos/trending');
    expect(youtube.calls[0].headers['X-Goog-Api-Key']).toBe(TEST_KEY);
    for (const call of youtube.calls) expect(call.url).not.toContain(TEST_KEY);
    expect(JSON.stringify([response.body, response.headers])).not.toContain(TEST_KEY);
  });

  it('still returns videos when avatars cannot be loaded', async () => {
    youtube.fail('channels', 500, 'backendError');
    const { body } = await request(build()).get('/api/videos/trending').expect(200);
    expect(body.data.items[0].channelAvatar).toBeNull();
  });

  it('falls back to a search for a category without a chart, and pages within it', async () => {
    const app = build();
    youtube.on('videos', (params) =>
      params.get('chart')
        ? Response.json({ error: { errors: [{ reason: 'videoChartNotFound' }] } }, { status: 404 })
        : { items: [] },
    );
    const { body } = await request(app).get('/api/videos/trending?categoryId=27').expect(200);
    expect(youtube.lastOf('search').params.get('q')).toBe('Education');
    expect(body.data.nextPageToken).toBe('s.MORE');

    await request(app).get('/api/videos/trending?categoryId=27&pageToken=s.MORE').expect(200);
    expect(youtube.lastOf('search').params.get('pageToken')).toBe('MORE');
  });

  it('rejects unknown categories without spending a search', async () => {
    await request(build()).get('/api/videos/trending?categoryId=999').expect(404);
    expect(youtube.countOf('search')).toBe(0);
  });

  it('returns one video with its full description, or 404', async () => {
    const app = build();
    const { body } = await request(app).get(`/api/videos/${id(1)}`).expect(200);
    expect(body.data.description).toHaveLength(1000);

    youtube.on('videos', () => ({ items: [] }));
    const missing = await request(app).get(`/api/videos/${id(2)}`).expect(404);
    expect(missing.body.error.code).toBe('NOT_FOUND');
  });

  it('requests comments as plain text', async () => {
    const { body } = await request(build()).get(`/api/videos/${id(1)}/comments`).expect(200);
    expect(youtube.lastOf('commentThreads').params.get('textFormat')).toBe('plainText');
    expect(body.data).toMatchObject({ disabled: false, items: [{ id: 'c1', text: '<b>hi</b>' }] });
  });

  it('reports disabled comments as a normal state', async () => {
    youtube.fail('commentThreads', 403, 'commentsDisabled');
    const { body } = await request(build()).get(`/api/videos/${id(1)}/comments`).expect(200);
    expect(body.data).toEqual({ items: [], nextPageToken: null, disabled: true });
  });

  it('lists only assignable categories', async () => {
    const { body } = await request(build()).get('/api/categories').expect(200);
    expect(body.data.map((category) => category.id)).toEqual(['10', '27']);
  });
});

describe('search', () => {
  it('passes encoded text and filters on, and keeps the result order', async () => {
    youtube.on('search', () => ({
      items: [{ id: { videoId: id(9) } }, { id: { videoId: id(4) } }, { id: { videoId: id(9) } }],
    }));
    youtube.on('videos', (params) => ({
      items: params.get('id').split(',').sort().map((videoId) => ({ id: videoId })),
    }));
    const { body } = await request(build())
      .get('/api/search')
      .query({ q: ' c++ &  key=x ', order: 'date', duration: 'long', uploaded: 'week' })
      .expect(200);
    const { params } = youtube.lastOf('search');
    expect(params.get('q')).toBe('c++ & key=x');
    expect(params.get('order')).toBe('date');
    expect(params.get('videoDuration')).toBe('long');
    const age = Date.now() - Date.parse(params.get('publishedAfter'));
    expect(age / 86_400_000).toBeCloseTo(7, 1);
    expect(body.data.items.map((video) => video.id)).toEqual([id(9), id(4)]);
  });

  it('caches, ignoring case and spacing', async () => {
    const app = build();
    await request(app).get('/api/search?q=Cats');
    await request(app).get('/api/search?q=%20cats%20');
    expect(youtube.countOf('search')).toBe(1);
  });

  it('shares one upstream call between simultaneous requests', async () => {
    const app = build();
    await Promise.all([1, 2, 3].map(() => request(app).get('/api/search?q=cats').expect(200)));
    expect(youtube.countOf('search')).toBe(1);
  });

  it('returns suggestions', async () => {
    const { body } = await request(build()).get('/api/suggestions?q=ca%26t').expect(200);
    expect(youtube.lastOf('suggest').params.get('q')).toBe('ca&t');
    expect(youtube.lastOf('suggest').headers).toBeUndefined();
    expect(body.data).toEqual(['cats', 'cats and dogs']);
  });
});

describe('channels', () => {
  it('returns a channel', async () => {
    const { body } = await request(build()).get(`/api/channels/${channelId}`).expect(200);
    expect(body.data).toMatchObject({ id: channelId, subscriberCount: 1000 });
  });

  it('reads uploads from the playlist instead of searching', async () => {
    const { body } = await request(build()).get(`/api/channels/${channelId}/videos`).expect(200);
    expect(youtube.lastOf('playlistItems').params.get('playlistId')).toBe(`UU${'a'.repeat(22)}`);
    expect(youtube.countOf('search')).toBe(0);
    expect(body.data.items[0].id).toBe(id(3));
  });

  it('treats a missing uploads playlist as an empty channel', async () => {
    youtube.fail('playlistItems', 404, 'playlistNotFound');
    const { body } = await request(build()).get(`/api/channels/${channelId}/videos`).expect(200);
    expect(body.data.items).toEqual([]);
  });
});

describe('validation', () => {
  it.each([
    '/api/videos/short',
    `/api/videos/${id(1)}%26key=x`,
    '/api/channels/UCnope',
    '/api/search',
    '/api/search?q=%20%20',
    `/api/search?q=${'a'.repeat(151)}`,
    '/api/search?q=a&q=b',
    '/api/search?q=a&order=price',
    '/api/search?q=a&pageToken=%3Cscript%3E',
    '/api/suggestions?q=',
  ])('rejects %s', async (url) => {
    const { body } = await request(build()).get(url).expect(400);
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(youtube.calls).toHaveLength(0);
  });

  it('answers unknown and malformed API paths with the error envelope', async () => {
    const app = build();
    expect((await request(app).get('/api/nope').expect(404)).body.error.code).toBe('NOT_FOUND');
    expect((await request(app).get('/api/videos/%E0%A4%A').expect(400)).body.error.code).toBe(
      'BAD_REQUEST',
    );
    await request(app).post('/api/categories').expect(404);
  });
});

describe('upstream failures', () => {
  it.each([
    [403, 'quotaExceeded', 503, 'QUOTA_EXCEEDED'],
    [403, 'rateLimitExceeded', 503, 'UPSTREAM_BUSY'],
    [400, 'keyInvalid', 502, 'UPSTREAM_AUTH'],
    [403, 'accessNotConfigured', 502, 'UPSTREAM_AUTH'],
    [500, 'backendError', 502, 'UPSTREAM_ERROR'],
    [400, 'invalidPageToken', 400, 'BAD_REQUEST'],
  ])('maps %i %s to %i %s', async (upstream, reason, status, code) => {
    youtube.fail('videos', upstream, reason);
    const { body } = await request(build()).get('/api/videos/trending').expect(status);
    expect(body.error.code).toBe(code);
    expect(JSON.stringify(body)).not.toContain('12345');
  });

  it('reports a network failure without internals', async () => {
    youtube.on('videos', () => {
      throw new Error('connect ECONNREFUSED 10.0.0.1');
    });
    const { body } = await request(build()).get('/api/videos/trending').expect(502);
    expect(body.error.code).toBe('UPSTREAM_ERROR');
    expect(JSON.stringify(body)).not.toContain('10.0.0.1');
  });
});

describe('protection', () => {
  it('limits searches per IP, including paging a category that is really a search', async () => {
    const app = build({ SEARCH_LIMIT_PER_HOUR: '2' });
    await request(app).get('/api/search?q=a').expect(200);
    await request(app).get('/api/videos/trending?categoryId=27&pageToken=s.A').expect(200);
    const { body } = await request(app)
      .get('/api/videos/trending?categoryId=27&pageToken=s.B')
      .expect(429);
    expect(body.error.code).toBe('RATE_LIMITED');
    await request(app).get('/api/search?q=b').expect(429);
    await request(app).get('/api/videos/trending').expect(200);
  });

  it('limits all requests per IP and ignores a forged X-Forwarded-For', async () => {
    const app = build({ RATE_LIMIT_PER_MINUTE: '1' });
    await request(app).get('/api/categories').set('X-Forwarded-For', '1.1.1.1').expect(200);
    await request(app).get('/api/categories').set('X-Forwarded-For', '2.2.2.2').expect(429);
    await request(app).get('/health').expect(200);
  });

  it('allows only listed origins', async () => {
    const app = build({ CLIENT_ORIGINS: 'https://ok.example/, https://two.example' });
    const allowed = await request(app).get('/api/categories').set('Origin', 'https://ok.example');
    expect(allowed.headers['access-control-allow-origin']).toBe('https://ok.example');
    const denied = await request(app).get('/api/categories').set('Origin', 'https://evil.example');
    expect(denied.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('sends a referrer policy that lets YouTube embeds play', async () => {
    const { headers } = await request(build()).get('/health').expect(200);
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['content-security-policy']).toContain('https://www.youtube-nocookie.com');
    expect(headers['x-powered-by']).toBeUndefined();
  });
});

describe('serving the client', () => {
  let clientDir;
  beforeEach(() => {
    clientDir = mkdtempSync(path.join(os.tmpdir(), 'yt-client-'));
    mkdirSync(path.join(clientDir, 'assets'));
    writeFileSync(path.join(clientDir, 'index.html'), '<div id="root"></div>');
    writeFileSync(path.join(clientDir, 'assets', 'app.js'), 'export {}');
  });
  afterEach(() => rmSync(clientDir, { recursive: true, force: true }));

  it('serves client routes, assets and API errors separately', async () => {
    const app = build({}, { clientDir });
    const page = await request(app).get('/watch?v=x').expect(200);
    expect(page.text).toContain('id="root"');
    expect(page.headers['cache-control']).toBe('no-cache');
    const asset = await request(app).get('/assets/app.js').expect(200);
    expect(asset.headers['cache-control']).toContain('immutable');
    await request(app).get('/assets/old.js').expect(404);
    await request(app).get('/api/nope').expect(404).expect('Content-Type', /json/);
  });
});

describe('environment', () => {
  it('names a bad variable but not its value', () => {
    expect(() => parseEnv({ YOUTUBE_API_KEY: 'short-secret' })).toThrow(/YOUTUBE_API_KEY/);
    expect(() => parseEnv({ YOUTUBE_API_KEY: 'short-secret' })).not.toThrow(/short-secret/);
  });
});
