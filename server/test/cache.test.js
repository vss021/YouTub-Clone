import { describe, expect, it, vi } from 'vitest';
import { createCache } from '../src/lib/cache.js';

const setup = (options) => {
  let time = 0;
  const cache = createCache({ maxEntries: 2, staleMs: 100, now: () => time, ...options });
  return { cache, advance: (ms) => (time += ms) };
};

describe('cache', () => {
  it('expires entries after their TTL', () => {
    const { cache, advance } = setup();
    cache.set('a', 1, 10);
    advance(10);
    expect(cache.get('a')).toBe(1);
    advance(1);
    expect(cache.get('a')).toBeUndefined();
  });

  it('evicts the least recently used entry', () => {
    const { cache } = setup();
    cache.set('a', 1, 10);
    cache.set('b', 2, 10);
    cache.get('a');
    cache.set('c', 3, 10);
    expect(cache.size).toBe(2);
    expect(cache.get('b')).toBeUndefined();
    expect(cache.get('a')).toBe(1);
  });

  it('serves a stale value on an allowed error, until it is too old', async () => {
    const { cache, advance } = setup();
    const fail = () => Promise.reject(new Error('down'));
    const canServeStale = () => true;
    await cache.wrap('a', 10, async () => 'old');
    advance(50);
    await expect(cache.wrap('a', 10, fail, { canServeStale })).resolves.toBe('old');
    await expect(cache.wrap('a', 10, fail)).rejects.toThrow('down');
    advance(100);
    await expect(cache.wrap('a', 10, fail, { canServeStale })).rejects.toThrow('down');
  });

  it('does not cache failures', async () => {
    const { cache } = setup();
    const load = vi.fn().mockRejectedValueOnce(new Error('down')).mockResolvedValue('ok');
    await expect(cache.wrap('a', 10, load)).rejects.toThrow('down');
    await expect(cache.wrap('a', 10, load)).resolves.toBe('ok');
  });
});
