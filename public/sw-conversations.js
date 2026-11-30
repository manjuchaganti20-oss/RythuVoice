/* eslint-disable no-restricted-globals */
// RythuVoice Service Worker extension for caching recent conversations and basic farm data
const CONV_CACHE_NAME = 'rythuvoice-conversations-v1';
const MAX_CACHED_CONVERSATION_THREADS = 25;

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

async function pruneOldConversationMessages(cache, keepIds) {
  const keys = await cache.keys();
  const messageKeys = keys.filter((req) => new URL(req.url).pathname.startsWith('/offline-cache/messages/'));
  if (messageKeys.length <= MAX_CACHED_CONVERSATION_THREADS) return;

  const keepSet = new Set(keepIds.slice(0, MAX_CACHED_CONVERSATION_THREADS));
  for (const req of messageKeys) {
    const pathname = new URL(req.url).pathname;
    const convId = pathname.replace('/offline-cache/messages/', '').replace('.json', '');
    if (!keepSet.has(convId)) {
      await cache.delete(req);
    }
  }
}

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (data.type === 'CACHE_CONVERSATIONS_SNAPSHOT') {
    const conversations = Array.isArray(data.conversations)
      ? data.conversations.slice(0, MAX_CACHED_CONVERSATION_THREADS)
      : [];
    event.waitUntil(
      (async () => {
        const cache = await caches.open(CONV_CACHE_NAME);
        await cache.put(
          '/offline-cache/conversations.json',
          jsonResponse({
            updatedAt: new Date().toISOString(),
            conversations,
          })
        );
        await pruneOldConversationMessages(
          cache,
          conversations.map((c) => c.id).filter(Boolean)
        );
      })()
    );
    return;
  }

  if (data.type === 'CACHE_CONVERSATION_MESSAGES' && typeof data.convId === 'string') {
    const safeId = data.convId.replace(/[^a-zA-Z0-9_-]/g, '');
    if (!safeId) return;
    const messages = Array.isArray(data.messages) ? data.messages : [];
    event.waitUntil(
      (async () => {
        const cache = await caches.open(CONV_CACHE_NAME);
        await cache.put(
          `/offline-cache/messages/${safeId}.json`,
          jsonResponse({
            convId: safeId,
            updatedAt: new Date().toISOString(),
            messages,
          })
        );
      })()
    );
    return;
  }

  if (data.type === 'CACHE_FARM_SNAPSHOT') {
    event.waitUntil(
      (async () => {
        const cache = await caches.open(CONV_CACHE_NAME);
        await cache.put(
          '/offline-cache/farm-snapshot.json',
          jsonResponse({
            updatedAt: new Date().toISOString(),
            profile: data.profile || null,
            crops: Array.isArray(data.crops) ? data.crops : [],
            reminders: Array.isArray(data.reminders) ? data.reminders : [],
          })
        );
      })()
    );
    return;
  }

  if (data.type === 'CLEAR_CONVERSATIONS_CACHE') {
    event.waitUntil(caches.delete(CONV_CACHE_NAME));
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith('/offline-cache/')) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CONV_CACHE_NAME);
        const cached = await cache.match(url.pathname);
        if (cached) return cached;
        return jsonResponse({ cached: false }, 404);
      })()
    );
  }
});
