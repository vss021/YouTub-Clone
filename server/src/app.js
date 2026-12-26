import { existsSync } from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { createCache } from './lib/cache.js';
import { apiNotFound, errorHandler } from './middleware/errors.js';
import { createLimiter } from './middleware/rateLimit.js';
import { createYouTubeClient } from './youtube/youtube.client.js';
import { createYouTubeRouter } from './youtube/youtube.routes.js';
import { createYouTubeService } from './youtube/youtube.service.js';

const contentSecurityPolicy = {
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'"],
    // React and react-hot-toast set inline styles.
    styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: [
      "'self'",
      'data:',
      'https://*.ytimg.com',
      'https://*.ggpht.com',
      'https://*.googleusercontent.com',
    ],
    connectSrc: ["'self'"],
    frameSrc: ['https://www.youtube-nocookie.com'],
    objectSrc: ["'none'"],
    // Helmet adds this by default, which breaks a build served over plain http.
    upgradeInsecureRequests: null,
  },
};

export function createApp({ env, fetchImpl, clientDir }) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY);

  app.use(
    helmet({
      contentSecurityPolicy,
      // YouTube refuses to play embeds that arrive without a referrer.
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    }),
  );

  app.get('/health', (req, res) => res.json({ data: { status: 'ok' } }));

  const service = createYouTubeService({
    client: createYouTubeClient({ apiKey: env.YOUTUBE_API_KEY, fetchImpl }),
    cache: createCache({ maxEntries: env.CACHE_MAX_ENTRIES }),
    regionCode: env.REGION_CODE,
  });

  app.use(
    '/api',
    cors({ origin: env.CLIENT_ORIGINS, methods: ['GET'] }),
    createLimiter({
      windowMs: 60 * 1000,
      limit: env.RATE_LIMIT_PER_MINUTE,
      message: 'Too many requests. Wait a minute and try again.',
    }),
    createYouTubeRouter({ service, searchLimitPerHour: env.SEARCH_LIMIT_PER_HOUR }),
    apiNotFound,
  );

  if (clientDir && existsSync(path.join(clientDir, 'index.html'))) {
    app.use(
      '/assets',
      express.static(path.join(clientDir, 'assets'), {
        immutable: true,
        maxAge: '1y',
        fallthrough: false,
      }),
    );
    app.use(express.static(clientDir, { maxAge: 0 }));
    // Client-side routes all load the same document.
    app.get('/{*path}', (req, res) => {
      res.set('Cache-Control', 'no-cache').sendFile('index.html', { root: clientDir });
    });
  }

  app.use(apiNotFound);
  app.use(errorHandler);
  return app;
}
