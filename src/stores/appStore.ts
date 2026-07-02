import { create } from 'zustand';
import type { TranslationEntry, AnalyticsData, AppSettings, Toast } from '../types';
import { DEFAULT_SETTINGS, HISTORY_KEY, SETTINGS_KEY, ANALYTICS_KEY, MAX_HISTORY_ITEMS } from '../utils/constants';

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key: string, value: any) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch { /* quota */ }
}

interface AppState {
  sourceText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  isTranslating: boolean;
  error: string | null;
  quality: number;
  detectedLanguage: string | null;

  history: TranslationEntry[];
  historySearch: string;
  historyFilter: { sourceLang: string; targetLang: string };

  settings: AppSettings;
  toasts: Toast[];

  sidebarOpen: boolean;
  settingsOpen: boolean;
  historyOpen: boolean;
  statsOpen: boolean;

  recentPairs: string[];
  analytics: AnalyticsData;

  setSourceText: (text: string) => void;
  setTranslatedText: (text: string) => void;
  setSourceLang: (lang: string) => void;
  setTargetLang: (lang: string) => void;
  swapLanguages: () => void;
  setIsTranslating: (v: boolean) => void;
  setError: (err: string | null) => void;
  setQuality: (q: number) => void;
  setDetectedLanguage: (lang: string | null) => void;

  addToHistory: (entry: TranslationEntry) => void;
  removeFromHistory: (id: string) => void;
  clearHistory: () => void;
  toggleFavorite: (id: string) => void;
  setHistorySearch: (s: string) => void;
  setHistoryFilter: (f: { sourceLang: string; targetLang: string }) => void;

  updateSettings: (partial: Partial<AppSettings>) => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;

  toggleSidebar: () => void;
  setSettingsOpen: (v: boolean) => void;
  setHistoryOpen: (v: boolean) => void;
  setStatsOpen: (v: boolean) => void;

  addRecentPair: (s: string, t: string) => void;
  updateAnalytics: (chars: number, pair: string, time: number) => void;
  resetAnalytics: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  sourceText: '',
  translatedText: '',
  sourceLang: 'auto',
  targetLang: 'tr',
  isTranslating: false,
  error: null,
  quality: 0,
  detectedLanguage: null,

  history: loadJSON<TranslationEntry[]>(HISTORY_KEY, []),
  historySearch: '',
  historyFilter: { sourceLang: '', targetLang: '' },

  settings: { ...DEFAULT_SETTINGS, ...loadJSON<Partial<AppSettings>>(SETTINGS_KEY, {}) },
  toasts: [],

  sidebarOpen: false,
  settingsOpen: false,
  historyOpen: false,
  statsOpen: false,

  recentPairs: [],
  analytics: loadJSON<AnalyticsData>(ANALYTICS_KEY, {
    translationsToday: 0, translationsWeek: 0, translationsMonth: 0,
    charsToday: 0, charsWeek: 0, charsMonth: 0,
    langPairs: {}, avgResponseTime: 0,
  }),

  setSourceText: (text) => set({ sourceText: text }),
  setTranslatedText: (text) => set({ translatedText: text }),
  setSourceLang: (lang) => set({ sourceLang: lang }),
  setTargetLang: (lang) => set({ targetLang: lang }),
  swapLanguages: () => {
    const { sourceLang, targetLang, translatedText, sourceText } = get();
    if (sourceLang === 'auto') return;
    set({
      sourceLang: targetLang,
      targetLang: sourceLang,
      sourceText: translatedText,
      translatedText: sourceText,
    });
  },
  setIsTranslating: (v) => set({ isTranslating: v }),
  setError: (err) => set({ error: err }),
  setQuality: (q) => set({ quality: q }),
  setDetectedLanguage: (lang) => set({ detectedLanguage: lang }),

  addToHistory: (entry) => {
    const { history } = get();
    const updated = [entry, ...history].slice(0, MAX_HISTORY_ITEMS);
    set({ history: updated });
    saveJSON(HISTORY_KEY, updated);
  },
  removeFromHistory: (id) => {
    const updated = get().history.filter((h) => h.id !== id);
    set({ history: updated });
    saveJSON(HISTORY_KEY, updated);
  },
  clearHistory: () => {
    set({ history: [] });
    saveJSON(HISTORY_KEY, []);
  },
  toggleFavorite: (id) => {
    const updated = get().history.map((h) =>
      h.id === id ? { ...h, favorite: !h.favorite } : h
    );
    set({ history: updated });
    saveJSON(HISTORY_KEY, updated);
  },
  setHistorySearch: (s) => set({ historySearch: s }),
  setHistoryFilter: (f) => set({ historyFilter: f }),

  updateSettings: (partial) => {
    const settings = { ...get().settings, ...partial };
    set({ settings });
    saveJSON(SETTINGS_KEY, settings);
  },
  addToast: (toast) => {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const newToast = { ...toast, id };
    set((s) => ({ toasts: [...s.toasts, newToast] }));
    setTimeout(() => get().removeToast(id), toast.duration || 4000);
  },
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSettingsOpen: (v) => set({ settingsOpen: v }),
  setHistoryOpen: (v) => set({ historyOpen: v }),
  setStatsOpen: (v) => set({ statsOpen: v }),

  addRecentPair: (s, t) => {
    const pair = `${s}|${t}`;
    const pairs = [pair, ...get().recentPairs.filter((p) => p !== pair)].slice(0, 5);
    set({ recentPairs: pairs });
  },
  updateAnalytics: (chars, pair, time) => {
    const a = { ...get().analytics };
    const now = new Date();
    const dayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
    const stored = loadJSON<Record<string, { translations: number; chars: number }>>('linguaflow-daily', {});
    const today = stored[dayKey] || { translations: 0, chars: 0 };
    today.translations++;
    today.chars += chars;
    stored[dayKey] = today;
    saveJSON('linguaflow-daily', stored);

    a.translationsToday = today.translations;
    a.charsToday = today.chars;
    a.langPairs[pair] = (a.langPairs[pair] || 0) + 1;
    a.avgResponseTime = a.avgResponseTime ? (a.avgResponseTime + time) / 2 : time;

    const weekKeys = Object.keys(stored).slice(-7);
    a.translationsWeek = weekKeys.reduce((sum, k) => sum + (stored[k]?.translations || 0), 0);
    a.charsWeek = weekKeys.reduce((sum, k) => sum + (stored[k]?.chars || 0), 0);

    const monthKeys = Object.keys(stored).slice(-30);
    a.translationsMonth = monthKeys.reduce((sum, k) => sum + (stored[k]?.translations || 0), 0);
    a.charsMonth = monthKeys.reduce((sum, k) => sum + (stored[k]?.chars || 0), 0);

    set({ analytics: a });
    saveJSON(ANALYTICS_KEY, a);
  },
  resetAnalytics: () => {
    const a: AnalyticsData = {
      translationsToday: 0, translationsWeek: 0, translationsMonth: 0,
      charsToday: 0, charsWeek: 0, charsMonth: 0,
      langPairs: {}, avgResponseTime: 0,
    };
    set({ analytics: a });
    saveJSON(ANALYTICS_KEY, a);
    localStorage.removeItem('linguaflow-daily');
  },
}));
