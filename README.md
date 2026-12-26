# YouTube clone

A YouTube client built with React and the YouTube Data API v3. A small Express server holds the API key, so the key never reaches the browser.

## Features

- Trending feed with category filters, explore pages, channel pages and infinite scroll
- Search with suggestions (debounced, cached, full keyboard support), voice search, and filters for sort order, upload date and duration
- Watch page with description, comments, trending videos beside the player, and a simulated live chat
- Likes, watch later, history and subscriptions, saved in the browser and synced between tabs; remove one item or clear a whole list
- Hover a thumbnail for a second to preview the video
- Dark and light themes, usable from 360px phones to wide screens

## Setup

Needs Node 22.12 or newer.

```bash
npm install
npm --prefix server install
cp server/.env.example server/.env   # then set YOUTUBE_API_KEY
```

Create the key in the Google Cloud console with **YouTube Data API v3** enabled. Restrict it to that API and, in production, to your server's IP address.

Run both, in two terminals:

```bash
npm run dev:server   # API on http://localhost:4000
npm run dev          # client on http://localhost:3000, proxies /api to the server
```

## Environment

Server (`server/.env`, or real environment variables):

| Name | Default | Purpose |
|---|---|---|
| `YOUTUBE_API_KEY` | required | YouTube Data API key |
| `PORT` | `4000` | Port to listen on |
| `REGION_CODE` | `IN` | Country for trending videos and categories |
| `CLIENT_ORIGINS` | `http://localhost:3000` | Comma-separated browser origins allowed by CORS |
| `TRUST_PROXY` | `0` | Number of reverse proxies in front. Rate limits need the real client IP |
| `RATE_LIMIT_PER_MINUTE` | `120` | API requests per IP |
| `SEARCH_LIMIT_PER_HOUR` | `40` | Searches per IP |
| `CACHE_MAX_ENTRIES` | `500` | Responses kept in memory |

Client (root `.env`, optional, read at build time and **public**):

| Name | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `/api` | Full API URL when the client is on a different host |

## Scripts

| Command | Does |
|---|---|
| `npm run dev` / `npm run dev:server` | Development client / API |
| `npm run build` | Builds the client into `build/` |
| `npm start` | Runs the API, and serves `build/` if it exists |
| `npm run lint` | ESLint for client and server |
| `npm test` / `npm run test:server` | Client / server tests (YouTube is always mocked) |

## Deploy

- **One server:** run `npm run build`, then `NODE_ENV=production npm start`.
- **Static host and separate API:** build with `VITE_API_BASE_URL=https://your-api/api`, publish `build/`, and add the site's origin to `CLIENT_ORIGINS`. `public/_redirects` sends client routes to `index.html` on Netlify.

The cache and rate limits live in memory, so each server instance has its own.

## Structure

```
src/
  app/          router, error page, layout (header, sidebar)
  components/   shared UI: ui/ primitives, video/ cards and lists
  features/     videos, search, watch, channel, library (api -> hooks -> pages)
  services/     API client, TanStack Query client and keys
  store/        Redux: theme, sidebar and the saved library, with persistence
server/src/
  config/       environment validation
  lib/          cache, error type
  middleware/   validation, rate limits, error handler
  youtube/      routes -> service -> client, schemas, mappers
```

## API

Success is `{ "data": ... }`. Errors are `{ "error": { "code", "message", "details"? } }`. Lists return `{ items, nextPageToken }`; pass the token back as `pageToken`.

| GET | Query | Quota units if not cached |
|---|---|---|
| `/health` | | 0 |
| `/api/categories` | | 1 |
| `/api/videos/trending` | `categoryId`, `pageToken` | 2 (about 100 for categories without a trending chart) |
| `/api/videos/:videoId` | | 2 |
| `/api/videos/:videoId/comments` | `pageToken` | 1 |
| `/api/channels/:channelId` | | 1 |
| `/api/channels/:channelId/videos` | `pageToken` | 3 |
| `/api/search` | `q`, `order`, `duration`, `uploaded`, `pageToken` | about 102 |
| `/api/suggestions` | `q` | 0 |

A free project has 10,000 units a day. When they run out the API answers `503 QUOTA_EXCEEDED`, unless it still holds an older copy (up to 24 hours) to serve instead.
