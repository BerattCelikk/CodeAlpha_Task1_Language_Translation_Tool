import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useAppStore } from '../stores/appStore';
import { LANGUAGES } from '../utils/constants';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Search, X, RotateCw } from 'lucide-react';

interface Props {
  side: 'source' | 'target';
  value: string;
  onChange: (code: string) => void;
  autoDetect?: boolean;
  detectedLanguage?: string | null;
}

const GROUPS = ['Germanic', 'Romance', 'Slavic', 'Asian', 'Indic', 'Semitic', 'Turkic', 'Uralic', 'Austronesian', 'Other'];

export function LanguageSelector({ side, value, onChange, autoDetect, detectedLanguage }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const recentPairs = useAppStore((s) => s.recentPairs);

  const selectedLang = useMemo(
    () => LANGUAGES.find((l) => l.code === value),
    [value]
  );

  const filtered = useMemo(() => {
    let list = LANGUAGES;

    if (groupFilter) {
      list = list.filter((l) => l.group === groupFilter);
    }

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (l) =>
          l.name.toLowerCase().includes(q) ||
          l.nativeName.toLowerCase().includes(q) ||
          l.code.includes(q)
      );
    }

    if (side === 'source' && value === 'auto') {
      return list;
    }

    return list;
  }, [search, groupFilter, side, value]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSelect = useCallback((code: string) => {
    onChange(code);
    setOpen(false);
    setSearch('');
    setGroupFilter(null);
  }, [onChange]);

  return (
    <div ref={ref} className="relative" role="combobox" aria-expanded={open} aria-haspopup="listbox">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 w-full px-3 py-2.5 rounded-md border border-border dark:border-border-dark bg-surface dark:bg-surface-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer"
        aria-label={`Select ${side} language`}
      >
        <span className="text-base leading-none">
          {value === 'auto' ? '🌐' : (selectedLang?.flag || '🌐')}
        </span>
        <span className="text-sm font-medium text-text dark:text-text-dark flex-1 text-left">
          {value === 'auto'
            ? 'Auto Detect'
            : selectedLang?.name || 'Select Language'}
        </span>
        {value === 'auto' && detectedLanguage && (
          <span className="text-[10px] text-muted dark:text-muted-dark bg-border dark:bg-border-dark px-1.5 py-0.5 rounded">
            {detectedLanguage}
          </span>
        )}
        <ChevronDown className={`w-3.5 h-3.5 text-muted dark:text-muted-dark transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 mt-1 w-72 sm:w-80 max-h-96 rounded-lg border border-border dark:border-border-dark bg-surface dark:bg-surface-dark shadow-[0_4px_6px_rgba(0,0,0,0.07),0_10px_15px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_6px_rgba(0,0,0,0.4),0_10px_15px_rgba(0,0,0,0.3)] overflow-hidden"
            role="listbox"
          >
            <div className="p-2 border-b border-border dark:border-border-dark">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted dark:text-muted-dark" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search languages..."
                  className="w-full px-3.5 py-2.5 rounded-md border border-border dark:border-border-dark bg-surface dark:bg-surface-dark text-text dark:text-text-dark placeholder:text-muted/50 dark:placeholder:text-muted-dark/40 focus:outline-none focus:ring-2 focus:ring-[#818cf8]/30 focus:border-[#818cf8] transition-all duration-200 pl-8 py-2 text-sm"
                  autoFocus
                  aria-label="Search languages"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer p-0.5"
                    aria-label="Clear search"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Group filters */}
              <div className="flex gap-1 mt-2 overflow-x-auto scrollbar-thin pb-1">
                <button
                  onClick={() => setGroupFilter(null)}
                  className={`shrink-0 px-2 py-1 text-[10px] rounded-full border transition-all cursor-pointer ${
                    !groupFilter
                      ? 'bg-primary-500 text-white border-primary-500'
                      : 'border-border dark:border-border-dark text-muted dark:text-muted-dark hover:border-primary-300'
                  }`}
                >
                  All
                </button>
                {GROUPS.map((g) => (
                  <button
                    key={g}
                    onClick={() => setGroupFilter(g === groupFilter ? null : g)}
                    className={`shrink-0 px-2 py-1 text-[10px] rounded-full border transition-all cursor-pointer ${
                      g === groupFilter
                        ? 'bg-primary-500 text-white border-primary-500'
                        : 'border-border dark:border-border-dark text-muted dark:text-muted-dark hover:border-primary-300'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-y-auto max-h-64 scrollbar-thin">
              {autoDetect && (
                <button
                  onClick={() => handleSelect('auto')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm transition-colors cursor-pointer ${
                    value === 'auto'
                      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                      : 'hover:bg-black/5 dark:hover:bg-white/5 text-text dark:text-text-dark'
                  }`}
                  role="option"
                  aria-selected={value === 'auto'}
                >
                  <span className="text-base">🌐</span>
                  <div className="flex-1 text-left">
                    <span className="font-medium">Auto Detect</span>
                    <p className="text-[10px] text-muted dark:text-muted-dark">Detect language automatically</p>
                  </div>
                  {detectedLanguage && (
                    <span className="text-[10px] text-muted dark:text-muted-dark">Detected: {detectedLanguage}</span>
                  )}
                </button>
              )}

              {filtered.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => handleSelect(lang.code)}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors cursor-pointer ${
                    value === lang.code
                      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                      : 'hover:bg-black/5 dark:hover:bg-white/5 text-text dark:text-text-dark'
                  }`}
                  role="option"
                  aria-selected={value === lang.code}
                >
                  <span className="text-base">{lang.flag}</span>
                  <div className="flex-1 text-left">
                    <span className="font-medium">{lang.name}</span>
                    <span className="text-[10px] text-muted dark:text-muted-dark ml-1.5">{lang.nativeName}</span>
                  </div>
                  <span className="text-[10px] text-muted dark:text-muted-dark font-mono">{lang.code}</span>
                </button>
              ))}

              {filtered.length === 0 && (
                <div className="px-3 py-6 text-center text-sm text-muted dark:text-muted-dark">
                  No languages found
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
