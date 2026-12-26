import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export const CLIENT_BUILD_DIR = path.resolve(serverRoot, '../build');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(0).max(65535).default(4000),
  YOUTUBE_API_KEY: z.string().trim().min(20, 'is missing or too short'),
  REGION_CODE: z
    .string()
    .regex(/^[A-Z]{2}$/, 'must be a two-letter country code such as IN')
    .default('IN'),
  CLIENT_ORIGINS: z
    .string()
    .default('http://localhost:3000')
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim().replace(/\/$/, ''))
        .filter(Boolean),
    ),
  TRUST_PROXY: z.coerce.number().int().min(0).max(10).default(0),
  RATE_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(120),
  SEARCH_LIMIT_PER_HOUR: z.coerce.number().int().positive().default(40),
  CACHE_MAX_ENTRIES: z.coerce.number().int().positive().max(10_000).default(500),
});

/** Validates raw variables. Error messages name the variable, never its value. */
export function parseEnv(raw) {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const problems = result.error.issues.map(
      (issue) => `  ${issue.path.join('.')}: ${issue.message}`,
    );
    throw new Error(`Invalid environment. Check server/.env\n${problems.join('\n')}`);
  }
  return result.data;
}

export function loadEnv() {
  try {
    process.loadEnvFile(path.join(serverRoot, '.env'));
  } catch (error) {
    // Hosts usually inject variables directly, so a missing file is fine.
    if (error.code !== 'ENOENT') throw error;
  }
  return parseEnv(process.env);
}
