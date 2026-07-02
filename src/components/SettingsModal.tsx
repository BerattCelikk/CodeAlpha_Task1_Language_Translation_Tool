import { useState } from 'react';
import { useAppStore } from '../stores/appStore';
import { DOMAINS } from '../utils/constants';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Settings, Eye, EyeOff, Save, RotateCcw,
  Globe, Mic, Shield, Sliders
} from 'lucide-react';

export function SettingsModal() {
  const settingsOpen = useAppStore((s) => s.settingsOpen);
  const setSettingsOpen = useAppStore((s) => s.setSettingsOpen);
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);

  const [showKey, setShowKey] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(settings.apiKeys['mymemory'] || '');

  const handleSaveKey = () => {
    updateSettings({ apiKeys: { ...settings.apiKeys, mymemory: apiKeyInput } });
    useAppStore.getState().addToast({ type: 'success', message: 'API key saved (local only)' });
  };

  return (
    <AnimatePresence>
      {settingsOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/30 backdrop-blur-sm"
          onClick={() => setSettingsOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="w-full max-w-lg max-h-[75vh] bg-surface dark:bg-surface-dark rounded-lg border border-border dark:border-border-dark shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3),0_1px_2px_rgba(0,0,0,0.2)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Settings"
          >
            <div className="p-4 border-b border-border dark:border-border-dark flex items-center justify-between">
              <h2 className="text-base font-semibold text-text dark:text-text-dark flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Settings
              </h2>
              <button onClick={() => setSettingsOpen(false)} className="p-2 rounded-md text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto max-h-[60vh] scrollbar-thin space-y-5">

              <section>
                <h3 className="text-xs font-semibold text-text dark:text-text-dark mb-3 flex items-center gap-1.5 uppercase tracking-wider">
                  <Globe className="w-3.5 h-3.5 text-muted dark:text-muted-dark" />
                  Translation Preferences
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-text dark:text-text-dark">Formal Tone</p>
                      <p className="text-[11px] text-muted dark:text-muted-dark">Use formal language where available</p>
                    </div>
                    <button
                      onClick={() => updateSettings({ formalTone: !settings.formalTone })}
                      className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer ${settings.formalTone ? 'bg-primary-500' : 'bg-border dark:bg-border-dark'}`}
                      role="switch"
                      aria-checked={settings.formalTone}
                      aria-label="Toggle formal tone"
                    >
                      <motion.div
                        animate={{ x: settings.formalTone ? 20 : 2 }}
                        className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm"
                      />
                    </button>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-text dark:text-text-dark block mb-1.5">Domain / Context</label>
                    <select
                      value={settings.domain}
                      onChange={(e) => updateSettings({ domain: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-md border border-border dark:border-border-dark bg-surface dark:bg-surface-dark text-text dark:text-text-dark placeholder:text-muted/50 dark:placeholder:text-muted-dark/40 focus:outline-none focus:ring-2 focus:ring-[#818cf8]/30 focus:border-[#818cf8] transition-all duration-200 text-sm"
                      aria-label="Select domain"
                    >
                      {DOMAINS.map((d) => (
                        <option key={d.value} value={d.value}>{d.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-text dark:text-text-dark">Auto-save Translations</p>
                      <p className="text-[11px] text-muted dark:text-muted-dark">Save translations to history automatically</p>
                    </div>
                    <button
                      onClick={() => updateSettings({ autoSave: !settings.autoSave })}
                      className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer ${settings.autoSave ? 'bg-primary-500' : 'bg-border dark:bg-border-dark'}`}
                      role="switch"
                      aria-checked={settings.autoSave}
                      aria-label="Toggle auto-save"
                    >
                      <motion.div
                        animate={{ x: settings.autoSave ? 20 : 2 }}
                        className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm"
                      />
                    </button>
                  </div>
                </div>
              </section>

              <hr className="border-border dark:border-border-dark" />

              <section>
                <h3 className="text-xs font-semibold text-text dark:text-text-dark mb-3 flex items-center gap-1.5 uppercase tracking-wider">
                  <Mic className="w-3.5 h-3.5 text-muted dark:text-muted-dark" />
                  Speech & Audio
                </h3>
                <div>
                  <label className="text-sm font-medium text-text dark:text-text-dark block mb-1.5">Speech Rate</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={0.25}
                      max={2}
                      step={0.25}
                      value={settings.speechRate}
                      onChange={(e) => updateSettings({ speechRate: parseFloat(e.target.value) })}
                      className="flex-1 accent-primary-500 cursor-pointer"
                      aria-label="Speech rate"
                    />
                    <span className="text-sm text-muted dark:text-muted-dark w-8 text-right tabular-nums">
                      {settings.speechRate}x
                    </span>
                  </div>
                </div>
              </section>

              <hr className="border-border dark:border-border-dark" />

              <section>
                <h3 className="text-xs font-semibold text-text dark:text-text-dark mb-3 flex items-center gap-1.5 uppercase tracking-wider">
                  <Shield className="w-3.5 h-3.5 text-muted dark:text-muted-dark" />
                  API Configuration
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-text dark:text-text-dark block mb-1">MyMemory API Key (optional)</label>
                    <div className="relative">
                      <input
                        type={showKey ? 'text' : 'password'}
                        value={apiKeyInput}
                        onChange={(e) => setApiKeyInput(e.target.value)}
                        placeholder="Enter your API key"
                        className="w-full px-3.5 py-2.5 rounded-md border border-border dark:border-border-dark bg-surface dark:bg-surface-dark text-text dark:text-text-dark placeholder:text-muted/50 dark:placeholder:text-muted-dark/40 focus:outline-none focus:ring-2 focus:ring-[#818cf8]/30 focus:border-[#818cf8] transition-all duration-200 text-sm pr-20"
                        aria-label="API key"
                      />
                      <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                        <button
                          onClick={() => setShowKey(!showKey)}
                          className="p-1.5 rounded-md text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer"
                          aria-label={showKey ? 'Hide key' : 'Show key'}
                        >
                          {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button onClick={handleSaveKey} className="btn-icon p-1.5" aria-label="Save key">
                          <Save className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-[10px] text-muted dark:text-muted-dark mt-1">
                      Key is stored locally in your browser only.
                    </p>
                  </div>
                </div>
              </section>

              <hr className="border-border dark:border-border-dark" />

              <section>
                <h3 className="text-xs font-semibold text-text dark:text-text-dark mb-3 flex items-center gap-1.5 uppercase tracking-wider">
                  <Sliders className="w-3.5 h-3.5 text-muted dark:text-muted-dark" />
                  Advanced
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-text dark:text-text-dark">Enable Analytics</p>
                      <p className="text-[11px] text-muted dark:text-muted-dark">Track usage statistics locally</p>
                    </div>
                    <button
                      onClick={() => updateSettings({ enableAnalytics: !settings.enableAnalytics })}
                      className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer ${settings.enableAnalytics ? 'bg-primary-500' : 'bg-border dark:bg-border-dark'}`}
                      role="switch"
                      aria-checked={settings.enableAnalytics}
                      aria-label="Toggle analytics"
                    >
                      <motion.div
                        animate={{ x: settings.enableAnalytics ? 20 : 2 }}
                        className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm"
                      />
                    </button>
                  </div>
                </div>
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
