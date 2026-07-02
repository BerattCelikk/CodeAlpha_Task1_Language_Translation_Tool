import { useMemo, useState } from 'react';
import { useAppStore } from '../stores/appStore';
import { formatDate, getQualityColor, getQualityLabel } from '../utils/formatters';
import {
  X, Search, Star, Trash2, Download, ArrowUpDown,
  ChevronLeft, ChevronRight, Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PAGE_SIZE = 10;

export function TranslationHistory() {
  const history = useAppStore((s) => s.history);
  const historyOpen = useAppStore((s) => s.historyOpen);
  const setHistoryOpen = useAppStore((s) => s.setHistoryOpen);
  const setSourceText = useAppStore((s) => s.setSourceText);
  const setSourceLang = useAppStore((s) => s.setSourceLang);
  const setTargetLang = useAppStore((s) => s.setTargetLang);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const removeFromHistory = useAppStore((s) => s.removeFromHistory);
  const clearHistory = useAppStore((s) => s.clearHistory);
  const addToast = useAppStore((s) => s.addToast);

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'timestamp' | 'quality' | 'chars'>('timestamp');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    let list = [...history];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((h) =>
        h.sourceText.toLowerCase().includes(q) ||
        h.translatedText.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'timestamp') cmp = a.timestamp - b.timestamp;
      else if (sortBy === 'quality') cmp = a.quality - b.quality;
      else cmp = a.chars - b.chars;
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [history, search, sortBy, sortAsc]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const handleSelect = (item: (typeof history)[0]) => {
    const sourceCode = item.sourceLang?.toLowerCase() || 'en';
    const targetCode = item.targetLang?.toLowerCase() || 'tr';
    setSourceText(item.sourceText);
    setSourceLang(sourceCode);
    setTargetLang(targetCode);
    setHistoryOpen(false);
  };

  const handleExportCSV = () => {
    const headers = 'Timestamp,Source Language,Target Language,Source Text,Translated Text,Quality,Chars\n';
    const rows = filtered.map((h) =>
      `"${formatDate(h.timestamp)}","${h.sourceLang}","${h.targetLang}","${h.sourceText.replace(/"/g, '""')}","${h.translatedText.replace(/"/g, '""')}","${h.quality}","${h.chars}"`
    ).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'translation-history.csv';
    a.click();
    URL.revokeObjectURL(url);
    addToast({ type: 'success', message: 'History exported!' });
  };

  return (
    <AnimatePresence>
      {historyOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/30 backdrop-blur-sm"
          onClick={() => setHistoryOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="w-full max-w-3xl max-h-[70vh] bg-surface dark:bg-surface-dark rounded-lg border border-border dark:border-border-dark shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3),0_1px_2px_rgba(0,0,0,0.2)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Translation history"
          >
            <div className="p-4 border-b border-border dark:border-border-dark flex items-center justify-between">
              <h2 className="text-base font-semibold text-text dark:text-text-dark flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Translation History
                <span className="text-muted dark:text-muted-dark text-sm font-normal">({filtered.length})</span>
              </h2>
              <div className="flex items-center gap-2">
                <button onClick={handleExportCSV} disabled={filtered.length === 0} className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md font-medium text-xs text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer" aria-label="Export CSV">
                  <Download className="w-3.5 h-3.5" /> Export
                </button>
                <button onClick={clearHistory} disabled={history.length === 0} className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md font-medium text-xs text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer text-red-500 hover:text-red-600" aria-label="Clear all history">
                  <Trash2 className="w-3.5 h-3.5" /> Clear
                </button>
                <button onClick={() => setHistoryOpen(false)} className="p-2 rounded-md text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer" aria-label="Close">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 border-b border-border dark:border-border-dark">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted dark:text-muted-dark" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                  placeholder="Search translations..."
                  className="w-full px-3.5 py-2.5 rounded-md border border-border dark:border-border-dark bg-surface dark:bg-surface-dark text-text dark:text-text-dark placeholder:text-muted/50 dark:placeholder:text-muted-dark/40 focus:outline-none focus:ring-2 focus:ring-[#818cf8]/30 focus:border-[#818cf8] transition-all duration-200 pl-9 py-2 text-sm"
                  aria-label="Search history"
                />
              </div>
            </div>

            <div className="overflow-y-auto max-h-[40vh] scrollbar-thin">
              {paged.length === 0 ? (
                <div className="py-10 text-center text-sm text-muted dark:text-muted-dark">
                  {history.length === 0 ? 'No translations yet' : 'No results found'}
                </div>
              ) : (
                paged.map((item) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-start gap-3 p-3 border-b border-border/50 dark:border-border-dark/50 hover:bg-black/5 dark:hover:bg-white/5 transition-colors group"
                  >
                    <button
                      onClick={() => toggleFavorite(item.id)}
                      className="shrink-0 mt-0.5 p-1.5 rounded-md text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer p-1"
                      aria-label={item.favorite ? 'Unfavorite' : 'Favorite'}
                    >
                      <Star className={`w-3.5 h-3.5 ${item.favorite ? 'fill-amber-400 text-amber-400' : ''}`} />
                    </button>

                    <button
                      onClick={() => handleSelect(item)}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                      aria-label={`Load translation: ${item.sourceText.slice(0, 50)}`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-semibold uppercase text-muted dark:text-muted-dark">
                          {item.sourceLang} → {item.targetLang}
                        </span>
                        <span className={`badge ${getQualityColor(item.quality)}`}>
                          {getQualityLabel(item.quality)}
                        </span>
                        <span className="text-[10px] text-muted dark:text-muted-dark">{item.chars} chars</span>
                      </div>
                      <p className="text-sm text-text dark:text-text-dark truncate">{item.sourceText}</p>
                      <p className="text-xs text-muted dark:text-muted-dark truncate mt-0.5">{item.translatedText}</p>
                    </button>

                    <div className="shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-[10px] text-muted dark:text-muted-dark">{formatDate(item.timestamp)}</span>
                      <button
                        onClick={() => {
                          removeFromHistory(item.id);
                          addToast({ type: 'info', message: 'Entry removed' });
                        }}
                        className="p-1.5 rounded-md text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer p-1 text-red-400 hover:text-red-500"
                        aria-label="Delete entry"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {totalPages > 1 && (
              <div className="p-3 border-t border-border dark:border-border-dark flex items-center justify-between">
                <button
                  onClick={() => setPage(Math.max(0, page - 1))}
                  disabled={page === 0}
                  className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md font-medium text-xs text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>
                <span className="text-xs text-muted dark:text-muted-dark">
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                  disabled={page >= totalPages - 1}
                  className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md font-medium text-xs text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer"
                  aria-label="Next page"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
