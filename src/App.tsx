import { useEffect } from 'react';
import { useAppStore } from './stores/appStore';
import { Header } from './components/Header';
import { TranslationPanel } from './components/TranslationPanel';
import { TranslationHistory } from './components/TranslationHistory';
import { StatsDashboard } from './components/StatsDashboard';
import { SettingsModal } from './components/SettingsModal';
import { ToastContainer } from './components/Toast';
import { AnimatePresence, motion } from 'framer-motion';
import { History, BarChart3, Bookmark, Languages, ArrowRight } from 'lucide-react';

function Sidebar() {
  const sidebarOpen = useAppStore((s) => s.sidebarOpen);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const setHistoryOpen = useAppStore((s) => s.setHistoryOpen);
  const setStatsOpen = useAppStore((s) => s.setStatsOpen);
  const history = useAppStore((s) => s.history);
  const recentPairs = useAppStore((s) => s.recentPairs);

  const topPairs = recentPairs.map((p) => p.split('|')).filter((p) => p.length === 2);

  return (
    <AnimatePresence>
      {sidebarOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 z-30 lg:hidden"
            onClick={toggleSidebar}
          />
          <motion.aside
            initial={{ x: -280, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -280, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed left-0 top-14 bottom-0 z-30 w-[260px] bg-surface dark:bg-surface-dark rounded-lg border border-border dark:border-border-dark shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3),0_1px_2px_rgba(0,0,0,0.2)] rounded-none border-l-0 border-t-0 border-b-0 overflow-y-auto scrollbar-thin"
            aria-label="Sidebar"
          >
            <div className="p-4 space-y-4">
              <div>
                <h3 className="text-[10px] font-semibold uppercase tracking-wider text-muted dark:text-muted-dark mb-2 flex items-center gap-1.5">
                  <Languages className="w-3 h-3" />
                  Quick Pairs
                </h3>
                {topPairs.length === 0 ? (
                  <p className="text-xs text-muted dark:text-muted-dark">No recent pairs</p>
                ) : (
                  <div className="space-y-1">
                    {topPairs.map(([s, t], idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          useAppStore.getState().setSourceLang(s);
                          useAppStore.getState().setTargetLang(t);
                          toggleSidebar();
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-sm text-text dark:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                      >
                        <span className="text-[10px] font-mono text-muted dark:text-muted-dark">{s}</span>
                        <ArrowRight className="w-2.5 h-2.5 text-muted dark:text-muted-dark" />
                        <span className="text-[10px] font-mono text-muted dark:text-muted-dark">{t}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <hr className="border-border dark:border-border-dark" />

              <div className="space-y-1">
                <button
                  onClick={() => { setHistoryOpen(true); toggleSidebar(); }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm text-text dark:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <History className="w-4 h-4 text-muted dark:text-muted-dark" />
                  History
                  {history.length > 0 && (
                    <span className="ml-auto text-[10px] text-muted dark:text-muted-dark bg-border dark:bg-border-dark px-1.5 py-0.5 rounded-full">
                      {history.length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => { setStatsOpen(true); toggleSidebar(); }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm text-text dark:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <BarChart3 className="w-4 h-4 text-muted dark:text-muted-dark" />
                  Statistics
                </button>
              </div>

              <hr className="border-border dark:border-border-dark" />

              <div>
                <h3 className="text-[10px] font-semibold uppercase tracking-wider text-muted dark:text-muted-dark mb-2 flex items-center gap-1.5">
                  <Bookmark className="w-3 h-3" />
                  Info
                </h3>
                <p className="text-xs text-muted dark:text-muted-dark leading-relaxed">
                  Translate text between 100+ languages. Powered by MyMemory API.
                </p>
                <p className="text-xs text-muted dark:text-muted-dark mt-2">
                  Keyboard shortcut: <kbd className="px-1 py-0.5 text-[10px] font-mono bg-border dark:bg-border-dark rounded">Ctrl+Enter</kbd>
                </p>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function App() {
  const addToast = useAppStore((s) => s.addToast);

  useEffect(() => {
    addToast({ type: 'info', message: 'Welcome to LinguaFlow! Type text and press Enter to translate.', duration: 5000 });
  }, []);

  return (
    <div className="min-h-screen bg-bg dark:bg-bg-dark transition-colors duration-300">
      <Header />
      <Sidebar />

      <main className="max-w-5xl mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6 lg:py-8">
        <TranslationPanel />
      </main>

      <TranslationHistory />
      <StatsDashboard />
      <SettingsModal />
      <ToastContainer />
    </div>
  );
}

export default App;
