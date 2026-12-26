/**
 * In-memory LRU cache with a TTL per entry.
 *
 * - Concurrent requests for the same key share one upstream call.
 * - Expired entries are kept for `staleMs` so they can be served when YouTube
 *   is unavailable or the daily quota is used up.
 */
export function createCache({ maxEntries, staleMs = 24 * 60 * 60 * 1000, now = Date.now }) {
  const entries = new Map();
  const pending = new Map();

  function read(key) {
    const entry = entries.get(key);
    if (!entry) return undefined;
    if (now() > entry.expiresAt + staleMs) {
      entries.delete(key);
      return undefined;
    }
    // Re-insert so the Map's insertion order is the usage order.
    entries.delete(key);
    entries.set(key, entry);
    return entry;
  }

  function get(key) {
    const entry = read(key);
    return entry && now() <= entry.expiresAt ? entry.value : undefined;
  }

  function set(key, value, ttlMs) {
    entries.delete(key);
    entries.set(key, { value, expiresAt: now() + ttlMs });
    while (entries.size > maxEntries) entries.delete(entries.keys().next().value);
  }

  async function wrap(key, ttlMs, load, { canServeStale = () => false } = {}) {
    const fresh = get(key);
    if (fresh !== undefined) return fresh;
    if (pending.has(key)) return pending.get(key);

    const promise = (async () => {
      try {
        const value = await load();
        set(key, value, ttlMs);
        return value;
      } catch (error) {
        const stale = read(key);
        if (stale && canServeStale(error)) return stale.value;
        throw error;
      } finally {
        pending.delete(key);
      }
    })();
    pending.set(key, promise);
    return promise;
  }

  return {
    get,
    set,
    wrap,
    get size() {
      return entries.size;
    },
  };
}
