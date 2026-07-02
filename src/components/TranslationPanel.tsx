import { useCallback, useEffect } from 'react';
import { useAppStore } from '../stores/appStore';
import { useTranslation } from '../hooks/useTranslation';
import { useLanguageDetection } from '../hooks/useLanguageDetection';
import { LanguageSelector } from './LanguageSelector';
import { SourceInput } from './SourceInput';
import { OutputDisplay } from './OutputDisplay';
import { motion } from 'framer-motion';
import { ArrowLeftRight, ArrowRight, Trash2, Sparkles } from 'lucide-react';

export function TranslationPanel() {
  const sourceLang = useAppStore((s) => s.sourceLang);
  const targetLang = useAppStore((s) => s.targetLang);
  const sourceText = useAppStore((s) => s.sourceText);
  const setSourceLang = useAppStore((s) => s.setSourceLang);
  const setTargetLang = useAppStore((s) => s.setTargetLang);
  const swapLanguages = useAppStore((s) => s.swapLanguages);
  const setIsTranslating = useAppStore((s) => s.setIsTranslating);

  const { translate, clear, isTranslating, error, quality, detectedLanguage } = useTranslation();
  const { detected: autoDetected } = useLanguageDetection(sourceText);

  const handleTranslate = useCallback(() => {
    if (!sourceText.trim() || isTranslating) return;
    translate(sourceText, sourceLang, targetLang);
  }, [sourceText, sourceLang, targetLang, isTranslating, translate]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleTranslate();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleTranslate]);

  const displayDetected = sourceLang === 'auto' ? (detectedLanguage || autoDetected) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-surface dark:bg-surface-dark rounded-lg border border-border dark:border-border-dark shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3),0_1px_2px_rgba(0,0,0,0.2)] transition-shadow duration-300 overflow-hidden"
    >
      {/* Language selectors */}
      <div className="p-3 sm:p-4 border-b border-border dark:border-border-dark">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex-1 min-w-0">
            <LanguageSelector
              side="source"
              value={sourceLang}
              onChange={setSourceLang}
              autoDetect
              detectedLanguage={displayDetected}
            />
          </div>

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={swapLanguages}
            disabled={sourceLang === 'auto'}
            className="shrink-0 p-2 rounded-full bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
            aria-label="Swap languages"
            title="Swap languages"
          >
            <ArrowLeftRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </motion.button>

          <div className="flex-1 min-w-0">
            <LanguageSelector side="target" value={targetLang} onChange={setTargetLang} />
          </div>
        </div>
      </div>

      {/* Split panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-border dark:divide-border-dark">
        {/* Source */}
        <div className="p-3 sm:p-4 flex flex-col min-h-[250px]">
          <SourceInput />
        </div>

        {/* Target */}
        <div className="p-3 sm:p-4 flex flex-col min-h-[250px]">
          <OutputDisplay />
        </div>
      </div>

      {/* Actions bar */}
      <div className="p-3 sm:p-4 border-t border-border dark:border-border-dark flex items-center gap-2">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleTranslate}
          disabled={!sourceText.trim() || isTranslating}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md font-medium text-sm text-white bg-gradient-to-br from-[#1F4788] to-[#1a3d75] hover:from-[#1a3d75] hover:to-[#153162] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 active:scale-[0.98] cursor-pointer flex-1"
          aria-label="Translate now"
        >
          {isTranslating ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Translating...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Translate Now
            </>
          )}
        </motion.button>

        <button
          onClick={clear}
          className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md font-medium text-sm text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer"
          aria-label="Clear all"
          disabled={!sourceText}
        >
          <Trash2 className="w-4 h-4" />
          Clear
        </button>

        <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-muted dark:text-muted-dark bg-border dark:bg-border-dark rounded">
          <span className="text-[9px]">{navigator.platform?.includes('Mac') ? '⌘' : 'Ctrl'}</span>
          <span>+</span>
          <span>↵</span>
        </kbd>
      </div>
    </motion.div>
  );
}
