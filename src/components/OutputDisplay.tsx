import { useState, useEffect, useCallback } from 'react';
import { useAppStore } from '../stores/appStore';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { getQualityColor, getQualityLabel, formatDate } from '../utils/formatters';
import {
  Copy, Check, Download, Volume2, VolumeX, Share2,
  FileText, FileSpreadsheet, ChevronDown, Loader2, ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { QUALITY_THRESHOLDS } from '../utils/constants';

export function OutputDisplay() {
  const translatedText = useAppStore((s) => s.translatedText);
  const quality = useAppStore((s) => s.quality);
  const detectedLanguage = useAppStore((s) => s.detectedLanguage);
  const isTranslating = useAppStore((s) => s.isTranslating);
  const error = useAppStore((s) => s.error);
  const addToast = useAppStore((s) => s.addToast);

  const { speak, stop, speaking, isSupported } = useSpeechSynthesis();
  const [copied, setCopied] = useState(false);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [speechRate, setSpeechRate] = useState(1);

  useEffect(() => {
    if (copied) {
      const t = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(t);
    }
  }, [copied]);

  const handleCopy = useCallback(async () => {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      addToast({ type: 'success', message: 'Copied to clipboard!' });
    } catch {
      const ta = document.createElement('textarea');
      ta.value = translatedText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
    }
  }, [translatedText, addToast]);

  const handleSpeak = useCallback(() => {
    if (speaking) {
      stop();
    } else {
      const targetLang = useAppStore.getState().targetLang;
      speak(translatedText, { lang: targetLang, rate: speechRate });
    }
  }, [speaking, stop, speak, translatedText, speechRate]);

  const handleShare = useCallback(async () => {
    if (!translatedText || !navigator.share) return;
    try {
      await navigator.share({
        title: 'Translation',
        text: translatedText,
      });
    } catch { /* user cancelled */ }
  }, [translatedText]);

  const handleDownload = useCallback((format: 'txt' | 'csv') => {
    if (!translatedText) return;
    const mime = format === 'txt' ? 'text/plain' : 'text/csv';
    const ext = format;
    const blob = new Blob([translatedText], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `translation.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setShowDownloadMenu(false);
    addToast({ type: 'success', message: `Downloaded as .${ext}` });
  }, [translatedText, addToast]);

  const qualityColor = quality > 0 ? getQualityColor(quality) : '';
  const qualityLabel = quality > 0 ? getQualityLabel(quality) : '';

  return (
    <div className="flex flex-col gap-2 h-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-muted dark:text-muted-dark uppercase tracking-wider">
            Translation
          </label>
          {quality > 0 && (
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${qualityColor}`}
            >
              {qualityLabel} ({Math.round(quality * 100)}%)
            </motion.span>
          )}
          {detectedLanguage && (
            <span className="text-[10px] text-muted dark:text-muted-dark bg-border dark:bg-border-dark px-1.5 py-0.5 rounded">
              {detectedLanguage}
            </span>
          )}
        </div>

        {translatedText && (
          <div className="flex items-center gap-0.5">
            {isSupported && (
              <button
                onClick={handleSpeak}
                className="p-1.5 rounded-md text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer"
                aria-label={speaking ? 'Stop' : 'Read aloud'}
                title={speaking ? 'Stop' : 'Read aloud'}
              >
                {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            )}
            <button
              onClick={handleCopy}
              className="p-1.5 rounded-md text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer"
              aria-label={copied ? 'Copied' : 'Copy to clipboard'}
              title={copied ? 'Copied!' : 'Copy'}
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <div className="relative">
              <button
                onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                className="p-1.5 rounded-md text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer"
                aria-label="Download"
                title="Download"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
              <AnimatePresence>
                {showDownloadMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -4, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.95 }}
                    className="absolute right-0 top-full mt-1 w-36 rounded-md border border-border dark:border-border-dark bg-surface dark:bg-surface-dark shadow-[0_4px_6px_rgba(0,0,0,0.07),0_10px_15px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_6px_rgba(0,0,0,0.4),0_10px_15px_rgba(0,0,0,0.3)] overflow-hidden z-10"
                  >
                    <button onClick={() => handleDownload('txt')} className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer">
                      <FileText className="w-3.5 h-3.5" /> .txt
                    </button>
                    <button onClick={() => handleDownload('csv')} className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer">
                      <FileSpreadsheet className="w-3.5 h-3.5" /> .csv
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {typeof navigator.share !== 'undefined' && (
              <button onClick={handleShare} className="p-1.5 rounded-md text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer" aria-label="Share" title="Share">
                <Share2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="relative flex-1">
        <div
          className="w-full h-full min-h-[160px] p-3.5 rounded-md border border-border dark:border-border-dark
            bg-surface dark:bg-surface-dark text-text dark:text-text-dark
            text-sm leading-relaxed transition-all duration-200 overflow-y-auto scrollbar-thin select-text"
          role="region"
          aria-live="polite"
          aria-label="Translated text"
          style={{ direction: 'ltr' }}
        >
          {isTranslating ? (
            <div className="flex items-center justify-center h-full py-10">
              <div className="flex flex-col items-center gap-2 text-muted dark:text-muted-dark">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span className="text-sm">Translating...</span>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-full py-10">
              <p className="text-red-500 text-sm text-center max-w-xs">{error}</p>
            </div>
          ) : translatedText ? (
            <p className="whitespace-pre-wrap break-words">{translatedText}</p>
          ) : (
            <p className="text-muted/40 dark:text-muted-dark/30 italic py-10 text-center">
              Translation will appear here...
            </p>
          )}
        </div>

        {translatedText && (
          <div className="absolute bottom-2 right-2 flex items-center gap-2">
            {isSupported && speaking && (
              <div className="flex items-center gap-1">
                {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                  <button
                    key={rate}
                    onClick={() => setSpeechRate(rate)}
                    className={`px-1.5 py-0.5 text-[10px] rounded cursor-pointer transition-all ${
                      speechRate === rate
                        ? 'bg-primary-500 text-white'
                        : 'bg-border dark:bg-border-dark text-muted dark:text-muted-dark hover:bg-primary-100 dark:hover:bg-primary-900/30'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
