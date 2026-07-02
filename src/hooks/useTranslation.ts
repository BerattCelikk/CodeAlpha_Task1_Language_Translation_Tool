import { useCallback, useRef } from 'react';
import { useAppStore } from '../stores/appStore';
import { fetchTranslation } from '../utils/api';
import { getCachedTranslation, setCachedTranslation } from '../utils/cache';
import { generateId, getLangName } from '../utils/formatters';
import { DEBOUNCE_MS } from '../utils/constants';

export function useTranslation() {
  const store = useAppStore((s) => s);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastReqRef = useRef<string>('');

  const translate = useCallback(async (text: string, source: string, target: string) => {
    if (!text.trim() || store.isTranslating) return;

    const reqKey = `${text.slice(0, 200)}|${source}|${target}`;
    if (reqKey === lastReqRef.current) return;
    lastReqRef.current = reqKey;

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      store.setIsTranslating(true);
      store.setError(null);

      try {
        const cached = await getCachedTranslation(text, source, target);
        if (cached) {
          const data = cached.data;
          store.setTranslatedText(data.responseData?.translatedText || '');
          store.setQuality(data.responseData?.match || 0);
          if (data.responseData?.detectedLanguage) {
            store.setDetectedLanguage(getLangName(data.responseData.detectedLanguage));
          }
          store.setIsTranslating(false);

          if (store.settings.enableAnalytics) {
            store.updateAnalytics(
              text.length,
              `${getLangName(source)}→${getLangName(target)}`,
              0
            );
          }
          return;
        }

        const startTime = performance.now();
        const data = await fetchTranslation(text, source, target);

        const responseTime = performance.now() - startTime;

        if (lastReqRef.current !== reqKey) return;

        if (data.responseStatus === 200 && data.responseData?.translatedText) {
          store.setTranslatedText(data.responseData.translatedText);
          store.setQuality(data.responseData.match || 0);

          if (data.responseData.detectedLanguage && source === 'auto') {
            store.setDetectedLanguage(getLangName(data.responseData.detectedLanguage));
          }

          await setCachedTranslation(text, source, target, data);

          const sourceName = getLangName(source === 'auto' ?
            (data.responseData.detectedLanguage || 'en') : source);
          const targetName = getLangName(target);

          store.addToHistory({
            id: generateId(),
            sourceText: text.slice(0, 500),
            translatedText: data.responseData.translatedText.slice(0, 500),
            sourceLang: sourceName,
            targetLang: targetName,
            quality: data.responseData.match || 0,
            chars: text.length,
            timestamp: Date.now(),
          });

          store.addRecentPair(source, target);

          if (store.settings.enableAnalytics) {
            store.updateAnalytics(
              text.length,
              `${sourceName}→${targetName}`,
              Math.round(responseTime)
            );
          }

          store.addToast({ type: 'success', message: 'Translation complete!' });
        } else {
          store.setError(data.responseDetails || 'Translation failed. Please try again.');
          store.addToast({ type: 'error', message: data.responseDetails || 'Translation failed.' });
        }
      } catch (err: any) {
        if (lastReqRef.current !== reqKey) return;
        const msg = err.userMessage || 'An unexpected error occurred.';
        store.setError(msg);
        store.addToast({ type: 'error', message: msg });
      } finally {
        if (lastReqRef.current === reqKey) {
          store.setIsTranslating(false);
        }
      }
    }, DEBOUNCE_MS);
  }, [store]);

  const clear = useCallback(() => {
    store.setSourceText('');
    store.setTranslatedText('');
    store.setError(null);
    store.setQuality(0);
    store.setDetectedLanguage(null);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    lastReqRef.current = '';
  }, [store]);

  return {
    translate,
    clear,
    isTranslating: store.isTranslating,
    error: store.error,
    quality: store.quality,
    detectedLanguage: store.detectedLanguage,
    translatedText: store.translatedText,
  };
}
