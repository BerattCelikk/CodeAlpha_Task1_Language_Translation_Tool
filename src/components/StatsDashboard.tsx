import { useMemo } from 'react';
import { useAppStore } from '../stores/appStore';
import { formatNumber } from '../utils/formatters';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, BarChart3, Languages, TextQuote, Gauge,
  TrendingUp, Clock, ArrowUp, ArrowDown, Zap
} from 'lucide-react';

export function StatsDashboard() {
  const statsOpen = useAppStore((s) => s.statsOpen);
  const setStatsOpen = useAppStore((s) => s.setStatsOpen);
  const analytics = useAppStore((s) => s.analytics);
  const history = useAppStore((s) => s.history);

  const topPairs = useMemo(() => {
    return Object.entries(analytics.langPairs)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5);
  }, [analytics.langPairs]);

  const topPhrases = useMemo(() => {
    const freq: Record<string, number> = {};
    history.forEach((h) => {
      const key = h.sourceText.slice(0, 50);
      freq[key] = (freq[key] || 0) + 1;
    });
    return Object.entries(freq)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5);
  }, [history]);

  const avgQuality = useMemo(() => {
    if (history.length === 0) return 0;
    return history.reduce((sum, h) => sum + h.quality, 0) / history.length;
  }, [history]);

  const weekData = useMemo(() => {
    const days: { label: string; count: number }[] = [];
    const stored = JSON.parse(localStorage.getItem('linguaflow-daily') || '{}');
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const day = stored[key];
      const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      days.push({
        label: labels[d.getDay()],
        count: day?.translations || 0,
      });
    }
    return days;
  }, [analytics]);

  const maxCount = Math.max(...weekData.map((d) => d.count), 1);

  return (
    <AnimatePresence>
      {statsOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/30 backdrop-blur-sm"
          onClick={() => setStatsOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="w-full max-w-3xl max-h-[75vh] bg-surface dark:bg-surface-dark rounded-lg border border-border dark:border-border-dark shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3),0_1px_2px_rgba(0,0,0,0.2)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Statistics dashboard"
          >
            <div className="p-4 border-b border-border dark:border-border-dark flex items-center justify-between">
              <h2 className="text-base font-semibold text-text dark:text-text-dark flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Statistics Dashboard
              </h2>
              <button onClick={() => setStatsOpen(false)} className="p-2 rounded-md text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto max-h-[60vh] scrollbar-thin space-y-4">
              {/* KPI cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-surface dark:bg-surface-dark rounded-lg border border-border dark:border-border-dark shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3),0_1px_2px_rgba(0,0,0,0.2)] p-3">
                  <div className="flex items-center gap-2 text-muted dark:text-muted-dark mb-1">
                    <Zap className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-medium uppercase">Today</span>
                  </div>
                  <p className="text-lg font-bold text-text dark:text-text-dark">{formatNumber(analytics.translationsToday)}</p>
                  <p className="text-[10px] text-muted dark:text-muted-dark">{formatNumber(analytics.charsToday)} chars</p>
                </div>
                <div className="bg-surface dark:bg-surface-dark rounded-lg border border-border dark:border-border-dark shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3),0_1px_2px_rgba(0,0,0,0.2)] p-3">
                  <div className="flex items-center gap-2 text-muted dark:text-muted-dark mb-1">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-medium uppercase">Week</span>
                  </div>
                  <p className="text-lg font-bold text-text dark:text-text-dark">{formatNumber(analytics.translationsWeek)}</p>
                  <p className="text-[10px] text-muted dark:text-muted-dark">{formatNumber(analytics.charsWeek)} chars</p>
                </div>
                <div className="bg-surface dark:bg-surface-dark rounded-lg border border-border dark:border-border-dark shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3),0_1px_2px_rgba(0,0,0,0.2)] p-3">
                  <div className="flex items-center gap-2 text-muted dark:text-muted-dark mb-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-medium uppercase">Response</span>
                  </div>
                  <p className="text-lg font-bold text-text dark:text-text-dark">{Math.round(analytics.avgResponseTime)}ms</p>
                  <p className="text-[10px] text-muted dark:text-muted-dark">Avg time</p>
                </div>
                <div className="bg-surface dark:bg-surface-dark rounded-lg border border-border dark:border-border-dark shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3),0_1px_2px_rgba(0,0,0,0.2)] p-3">
                  <div className="flex items-center gap-2 text-muted dark:text-muted-dark mb-1">
                    <Gauge className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-medium uppercase">Quality</span>
                  </div>
                  <p className="text-lg font-bold text-text dark:text-text-dark">{Math.round(avgQuality * 100)}%</p>
                  <p className="text-[10px] text-muted dark:text-muted-dark">Avg score</p>
                </div>
              </div>

              {/* Weekly chart */}
              <div className="bg-surface dark:bg-surface-dark rounded-lg border border-border dark:border-border-dark shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3),0_1px_2px_rgba(0,0,0,0.2)] p-4">
                <h3 className="text-xs font-semibold text-text dark:text-text-dark mb-3 flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5 text-muted dark:text-muted-dark" />
                  Weekly Translations
                </h3>
                <div className="flex items-end gap-2 h-24">
                  {weekData.map((day) => (
                    <div key={day.label} className="flex-1 flex flex-col items-center gap-1">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${(day.count / maxCount) * 100}%` }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                        className="w-full max-w-[32px] rounded-t-sm bg-gradient-to-t from-primary-500 to-primary-400"
                        style={{ minHeight: day.count > 0 ? 4 : 0 }}
                      />
                      <span className="text-[9px] text-muted dark:text-muted-dark">{day.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top language pairs */}
              <div className="bg-surface dark:bg-surface-dark rounded-lg border border-border dark:border-border-dark shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3),0_1px_2px_rgba(0,0,0,0.2)] p-4">
                <h3 className="text-xs font-semibold text-text dark:text-text-dark mb-3 flex items-center gap-1.5">
                  <Languages className="w-3.5 h-3.5 text-muted dark:text-muted-dark" />
                  Most Used Language Pairs
                </h3>
                {topPairs.length === 0 ? (
                  <p className="text-sm text-muted dark:text-muted-dark">No data yet</p>
                ) : (
                  <div className="space-y-2">
                    {topPairs.map(([pair, count]) => (
                      <div key={pair} className="flex items-center gap-2">
                        <span className="text-sm text-text dark:text-text-dark flex-1">{pair.replace('|', ' → ')}</span>
                        <div className="flex-1 h-2 rounded-full bg-border dark:bg-border-dark overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(count / topPairs[0][1]) * 100}%` }}
                            transition={{ duration: 0.5 }}
                            className="h-full rounded-full bg-gradient-to-r from-secondary-400 to-secondary-500"
                          />
                        </div>
                        <span className="text-xs text-muted dark:text-muted-dark w-8 text-right">{count}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Top phrases */}
              <div className="bg-surface dark:bg-surface-dark rounded-lg border border-border dark:border-border-dark shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3),0_1px_2px_rgba(0,0,0,0.2)] p-4">
                <h3 className="text-xs font-semibold text-text dark:text-text-dark mb-3 flex items-center gap-1.5">
                  <TextQuote className="w-3.5 h-3.5 text-muted dark:text-muted-dark" />
                  Most Translated Phrases
                </h3>
                {topPhrases.length === 0 ? (
                  <p className="text-sm text-muted dark:text-muted-dark">No data yet</p>
                ) : (
                  <div className="space-y-2">
                    {topPhrases.map(([phrase, count], idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="text-xs text-muted dark:text-muted-dark w-5">{idx + 1}.</span>
                        <span className="text-sm text-text dark:text-text-dark flex-1 truncate">{phrase}</span>
                        <span className="text-xs text-muted dark:text-muted-dark">{count}x</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
