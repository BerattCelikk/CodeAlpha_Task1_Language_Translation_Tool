import { useTheme } from '../hooks/useTheme';
import { useAppStore } from '../stores/appStore';
import { motion } from 'framer-motion';
import { Sun, Moon, Settings, History, BarChart3, Menu } from 'lucide-react';

export function Header() {
  const { isDark, toggleTheme } = useTheme();
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const setSettingsOpen = useAppStore((s) => s.setSettingsOpen);
  const setHistoryOpen = useAppStore((s) => s.setHistoryOpen);
  const setStatsOpen = useAppStore((s) => s.setStatsOpen);

  return (
    <header className="sticky top-0 z-40 bg-white/70 dark:bg-[#1e293b]/70 backdrop-blur-xl border-b border-[rgba(255,255,255,0.2)] dark:border-[rgba(255,255,255,0.08)] border-border dark:border-border-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-md text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer lg:hidden"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-sm">
              <span className="text-white font-display font-bold text-sm">LF</span>
            </div>
            <div>
              <h1 className="text-sm font-display font-semibold text-text dark:text-text-dark leading-tight">
                LinguaFlow
              </h1>
              <p className="text-[10px] text-muted dark:text-muted-dark leading-tight hidden sm:block">
                Translation Tool
              </p>
            </div>
          </div>
        </div>

        <nav className="flex items-center gap-1" role="navigation" aria-label="Main navigation">
          <button
            onClick={() => setHistoryOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md font-medium text-sm text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer hidden sm:inline-flex"
            aria-label="Translation history"
          >
            <History className="w-4 h-4" />
            <span className="hidden md:inline">History</span>
          </button>

          <button
            onClick={() => setStatsOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md font-medium text-sm text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer hidden sm:inline-flex"
            aria-label="Statistics dashboard"
          >
            <BarChart3 className="w-4 h-4" />
            <span className="hidden md:inline">Stats</span>
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-md text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <motion.div
              key={isDark ? 'moon' : 'sun'}
              initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              transition={{ duration: 0.2 }}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </motion.div>
          </button>

          <button
            onClick={() => setSettingsOpen(true)}
            className="p-2 rounded-md text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </nav>
      </div>
    </header>
  );
}
