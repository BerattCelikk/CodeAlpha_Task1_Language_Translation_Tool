import { useState, useEffect } from 'react';
import { useDebounce } from './useDebounce';
import { LANGUAGES } from '../utils/constants';

const SCRIPT_RANGES: Record<string, RegExp> = {
  zh: /[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/,
  ja: /[\u3040-\u309f\u30a0-\u30ff\u4e00-\u9fff]/,
  ko: /[\uac00-\ud7af\u1100-\u11ff\uffa0-\uffdc]/,
  ar: /[\u0600-\u06ff\u0750-\u077f]/,
  he: /[\u0590-\u05ff]/,
  th: /[\u0e00-\u0e7f]/,
  el: /[\u0391-\u03c9]/,
  ru: /[\u0400-\u04ff]/,
};

export function useLanguageDetection(text: string) {
  const [detected, setDetected] = useState<string | null>(null);
  const [confidence, setConfidence] = useState(0);
  const debouncedText = useDebounce(text, 1000);

  useEffect(() => {
    if (!debouncedText.trim()) {
      setDetected(null);
      setConfidence(0);
      return;
    }

    for (const [code, regex] of Object.entries(SCRIPT_RANGES)) {
      const matches = debouncedText.match(regex);
      if (matches) {
        const ratio = matches.length / debouncedText.length;
        if (ratio > 0.3) {
          setDetected(code);
          setConfidence(Math.min(Math.round(ratio * 100), 99));
          return;
        }
      }
    }

    const latinRatio = (debouncedText.match(/[a-zA-Z]/g)?.length || 0) / debouncedText.length;
    if (latinRatio > 0.8) {
      const common = ['the', 'and', 'that', 'have', 'this', 'with', 'from', 'which', 'their', 'about'];
      const words = debouncedText.toLowerCase().split(/\s+/);
      const enScore = words.filter((w) => common.includes(w)).length / words.length;

      const esWords = ['el', 'la', 'los', 'las', 'de', 'que', 'y', 'en', 'un', 'una'];
      const esScore = words.filter((w) => esWords.includes(w)).length / words.length;

      const frWords = ['le', 'la', 'les', 'de', 'que', 'et', 'en', 'un', 'une', 'des'];
      const frScore = words.filter((w) => frWords.includes(w)).length / words.length;

      const deWords = ['der', 'die', 'das', 'und', 'ist', 'sich', 'auf', 'für', 'mit', 'dem'];
      const deScore = words.filter((w) => deWords.includes(w)).length / words.length;

      const scores = [
        { code: 'en', score: enScore },
        { code: 'es', score: esScore },
        { code: 'fr', score: frScore },
        { code: 'de', score: deScore },
      ];

      scores.sort((a, b) => b.score - a.score);
      if (scores[0].score > 0.05) {
        setDetected(scores[0].code);
        setConfidence(Math.min(Math.round(scores[0].score * 100), 85));
        return;
      }
    }

    setDetected(null);
    setConfidence(0);
  }, [debouncedText]);

  return { detected, confidence };
}
