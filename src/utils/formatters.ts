export function formatDate(date: Date | number): string {
  const d = new Date(date);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

export function formatNumber(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return n.toLocaleString();
}

export function getQualityLabel(match: number): string {
  if (match >= 90) return 'Excellent';
  if (match >= 70) return 'Good';
  if (match >= 40) return 'Fair';
  return 'Poor';
}

export function getQualityColor(match: number): string {
  if (match >= 90) return 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20';
  if (match >= 70) return 'text-blue-500 bg-blue-50 dark:bg-blue-900/20';
  if (match >= 40) return 'text-amber-500 bg-amber-50 dark:bg-amber-900/20';
  return 'text-red-500 bg-red-50 dark:bg-red-900/20';
}

export function getLangName(code: string): string {
  const map: Record<string, string> = {
    en: 'EN', tr: 'TR', es: 'ES', fr: 'FR', de: 'DE',
    'zh-CN': 'ZH', ja: 'JA', ar: 'AR', pt: 'PT', hi: 'HI',
    ru: 'RU', ko: 'KO', it: 'IT', nl: 'NL', pl: 'PL',
    sv: 'SV', da: 'DA', fi: 'FI', cs: 'CS', el: 'EL',
    ro: 'RO', hu: 'HU', th: 'TH', vi: 'VI', id: 'ID',
    ms: 'MS', bg: 'BG', uk: 'UK', hr: 'HR', sr: 'SR',
    sk: 'SK', sl: 'SL', lt: 'LT', lv: 'LV', et: 'EE',
    no: 'NO', he: 'HE', fa: 'FA', ur: 'UR', bn: 'BN',
    ta: 'TA', te: 'TE', mr: 'MR', sw: 'SW', tl: 'TL',
  };
  return map[code] || code.toUpperCase();
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
