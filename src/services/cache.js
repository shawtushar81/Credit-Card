const store = new Map();

/**
 * Simple bounded in-memory read cache invalidated on admin writes.
 */
async function remember(key, ttlSeconds, loader) {
  const now = Date.now();
  const cached = store.get(key);
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }
  const value = await loader();
  store.set(key, { value, expiresAt: now + ttlSeconds * 1000 });
  return value;
}

function invalidatePrefix(prefix) {
  if (!prefix) {
    store.clear();
    return;
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) {
      store.delete(key);
    }
  }
}

function clearAllCache() {
  store.clear();
}

module.exports = { remember, invalidatePrefix, clearAllCache };
