import localforage from 'localforage';
import { CACHE_PREFIX } from './constants';

const translationCache = localforage.createInstance({
  name: 'linguaflow',
  storeName: 'translations',
});

const historyCache = localforage.createInstance({
  name: 'linguaflow',
  storeName: 'history',
});

function makeKey(text: string, source: string, target: string): string {
  return `${CACHE_PREFIX}${source}|${target}|${text.slice(0, 100)}`;
}

export async function getCachedTranslation(
  text: string,
  source: string,
  target: string
): Promise<{ data: any; timestamp: number } | null> {
  try {
    const key = makeKey(text, source, target);
    const cached = await translationCache.getItem<{ data: any; timestamp: number }>(key);
    if (!cached) return null;

    const age = Date.now() - cached.timestamp;
    if (age > 86400000) {
      await translationCache.removeItem(key);
      return null;
    }
    return cached;
  } catch {
    return null;
  }
}

export async function setCachedTranslation(
  text: string,
  source: string,
  target: string,
  data: any
): Promise<void> {
  try {
    const key = makeKey(text, source, target);
    await translationCache.setItem(key, { data, timestamp: Date.now() });
  } catch {
    // cache failure is non-critical
  }
}

export async function clearExpiredCache(): Promise<void> {
  try {
    const keys = await translationCache.keys();
    const now = Date.now();
    for (const key of keys) {
      const cached = await translationCache.getItem<{ timestamp: number }>(key);
      if (cached && now - cached.timestamp > 86400000) {
        await translationCache.removeItem(key);
      }
    }
  } catch {
    // non-critical
  }
}

export { translationCache, historyCache };
