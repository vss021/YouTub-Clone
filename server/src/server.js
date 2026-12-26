import { createApp } from './app.js';
import { CLIENT_BUILD_DIR, loadEnv } from './config/env.js';

let env;
try {
  env = loadEnv();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

const server = createApp({ env, clientDir: CLIENT_BUILD_DIR }).listen(env.PORT, (error) => {
  if (error) {
    console.error(`Could not listen on port ${env.PORT}: ${error.code}`);
    process.exit(1);
  }
  console.log(`API listening on http://localhost:${server.address().port}`);
});

function shutdown(signal) {
  console.log(`${signal} received, shutting down`);
  server.close(() => process.exit(0));
  // Do not hang on connections that never finish.
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
