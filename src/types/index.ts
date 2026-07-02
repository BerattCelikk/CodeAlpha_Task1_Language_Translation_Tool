export interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  group: LanguageGroup;
  rtl?: boolean;
}

export type LanguageGroup =
  | 'Germanic' | 'Romance' | 'Slavic' | 'Asian' | 'Indic'
  | 'Semitic' | 'Uralic' | 'Turkic' | 'Austronesian' | 'Other';

export interface TranslationResult {
  translatedText: string;
  match: number;
  detectedLanguage?: string;
  fromCache?: boolean;
}

export interface TranslationEntry {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  quality: number;
  chars: number;
  timestamp: number;
  favorite?: boolean;
}

export interface AnalyticsData {
  translationsToday: number;
  translationsWeek: number;
  translationsMonth: number;
  charsToday: number;
  charsWeek: number;
  charsMonth: number;
  langPairs: Record<string, number>;
  avgResponseTime: number;
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  apiProvider: 'mymemory';
  apiKeys: Record<string, string>;
  autoSave: boolean;
  formalTone: boolean;
  domain: string;
  maxHistory: number;
  speechRate: number;
  enableAnalytics: boolean;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}

export interface HistoryFilters {
  search: string;
  sourceLang: string;
  targetLang: string;
  dateFrom: string;
  dateTo: string;
  minQuality: number;
}
