export const CONV_CACHE_NAME = 'rythuvoice-conversations-v1';
const MAX_CACHED_THREADS = 25;

function sanitizeConvId(convId) {
  return String(convId || '').replace(/[^a-zA-Z0-9_-]/g, '');
}

async function writeJsonToCache(url, payload) {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const cache = await window.caches.open(CONV_CACHE_NAME);
    await cache.put(
      url,
      new Response(JSON.stringify(payload), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      })
    );
  } catch {
    // Ignore CacheStorage quota or privacy mode errors
  }
}

function postToActiveSW(message) {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  const controller = navigator.serviceWorker.controller;
  if (controller) {
    controller.postMessage(message);
  }
}

export async function syncConversationsToSWCache(conversations) {
  const recent = (conversations || []).slice(0, MAX_CACHED_THREADS);
  postToActiveSW({ type: 'CACHE_CONVERSATIONS_SNAPSHOT', conversations: recent });
  await writeJsonToCache('/offline-cache/conversations.json', {
    updatedAt: new Date().toISOString(),
    conversations: recent,
  });
}

export async function syncConversationMessagesToSWCache(convId, messages) {
  const safeId = sanitizeConvId(convId);
  if (!safeId) return;
  postToActiveSW({ type: 'CACHE_CONVERSATION_MESSAGES', convId: safeId, messages });
  await writeJsonToCache(`/offline-cache/messages/${safeId}.json`, {
    convId: safeId,
    updatedAt: new Date().toISOString(),
    messages,
  });
}

export async function syncFarmSnapshotToSWCache(snapshot) {
  postToActiveSW({ type: 'CACHE_FARM_SNAPSHOT', ...snapshot });
  await writeJsonToCache('/offline-cache/farm-snapshot.json', {
    updatedAt: new Date().toISOString(),
    ...snapshot,
  });
}

export async function readCachedConversationsFromSW() {
  if (typeof window === 'undefined') return [];
  try {
    const resp = await fetch('/offline-cache/conversations.json');
    if (resp.ok) {
      const data = await resp.json();
      if (Array.isArray(data.conversations)) return data.conversations;
    }
  } catch {
    // Fall through to direct CacheStorage lookup
  }

  if ('caches' in window) {
    try {
      const cache = await window.caches.open(CONV_CACHE_NAME);
      const match = await cache.match('/offline-cache/conversations.json');
      if (match) {
        const data = await match.json();
        if (Array.isArray(data.conversations)) return data.conversations;
      }
    } catch {
      return [];
    }
  }
  return [];
}

export async function readCachedMessagesFromSW(convId) {
  const safeId = sanitizeConvId(convId);
  if (!safeId || typeof window === 'undefined') return [];
  const url = `/offline-cache/messages/${safeId}.json`;

  try {
    const resp = await fetch(url);
    if (resp.ok) {
      const data = await resp.json();
      if (Array.isArray(data.messages)) return data.messages;
    }
  } catch {
    // Fall through to direct CacheStorage lookup
  }

  if ('caches' in window) {
    try {
      const cache = await window.caches.open(CONV_CACHE_NAME);
      const match = await cache.match(url);
      if (match) {
        const data = await match.json();
        if (Array.isArray(data.messages)) return data.messages;
      }
    } catch {
      return [];
    }
  }
  return [];
}

export async function readCachedFarmSnapshotFromSW() {
  if (typeof window === 'undefined') return null;
  const url = '/offline-cache/farm-snapshot.json';
  try {
    const resp = await fetch(url);
    if (resp.ok) {
      return await resp.json();
    }
  } catch {
    // Fall through
  }

  if ('caches' in window) {
    try {
      const cache = await window.caches.open(CONV_CACHE_NAME);
      const match = await cache.match(url);
      if (match) {
        return await match.json();
      }
    } catch {
      return null;
    }
  }
  return null;
}

export async function clearOfflineSWCache() {
  postToActiveSW({ type: 'CLEAR_CONVERSATIONS_CACHE' });
  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      await window.caches.delete(CONV_CACHE_NAME);
    } catch {
      // Ignore
    }
  }
}

export async function getOfflineCacheStats() {
  const swActive =
    typeof navigator !== 'undefined' &&
    'serviceWorker' in navigator &&
    Boolean(navigator.serviceWorker.controller);

  let cachedThreadsCount = 0;
  let cachedMessagesCount = 0;

  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const cache = await window.caches.open(CONV_CACHE_NAME);
      const keys = await cache.keys();
      cachedMessagesCount = keys.filter((req) =>
        new URL(req.url).pathname.startsWith('/offline-cache/messages/')
      ).length;
      const convMatch = await cache.match('/offline-cache/conversations.json');
      if (convMatch) {
        const data = await convMatch.json();
        cachedThreadsCount = Array.isArray(data.conversations) ? data.conversations.length : 0;
      }
    } catch {
      // Ignore
    }
  }

  return { swActive, cachedThreadsCount, cachedMessagesCount };
}
