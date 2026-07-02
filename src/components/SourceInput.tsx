import { useCallback, useRef, useReducer } from 'react';
import { useAppStore } from '../stores/appStore';
import { MAX_CHARS, DEBOUNCE_MS } from '../utils/constants';
import { wordCount } from '../utils/helpers';
import { Upload, RotateCcw, Redo } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';

interface UndoAction {
  text: string;
  timestamp: number;
}

function undoReducer(state: UndoAction[], action: { type: 'push' | 'undo' | 'clear'; payload?: string }) {
  switch (action.type) {
    case 'push':
      return [...state, { text: action.payload || '', timestamp: Date.now() }].slice(-30);
    case 'undo':
      return state.slice(0, -1);
    case 'clear':
      return [];
    default:
      return state;
  }
}

export function SourceInput() {
  const sourceText = useAppStore((s) => s.sourceText);
  const setSourceText = useAppStore((s) => s.setSourceText);
  const translatedText = useAppStore((s) => s.translatedText);
  const setTranslatedText = useAppStore((s) => s.setTranslatedText);
  const addToast = useAppStore((s) => s.addToast);

  const [undoStack, dispatch] = useReducer(undoReducer, []);
  const fileRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const charsLeft = MAX_CHARS - sourceText.length;
  const words = wordCount(sourceText);
  const progress = (sourceText.length / MAX_CHARS) * 100;

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value.slice(0, MAX_CHARS);
    dispatch({ type: 'push', payload: sourceText });
    setSourceText(val);
    if (translatedText) setTranslatedText('');
  }, [sourceText, translatedText, setSourceText, setTranslatedText]);

  const handlePaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      addToast({ type: 'info', message: 'Text pasted!' });
    } catch { /* ignore */ }
  }, [addToast]);

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    dispatch({ type: 'undo' });
    setSourceText(prev.text);
  }, [undoStack, setSourceText]);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isTxt = file.name.endsWith('.txt');
    const isDocx = file.name.endsWith('.docx');
    const isPdf = file.name.endsWith('.pdf');

    if (!isTxt && !isDocx && !isPdf) {
      addToast({ type: 'error', message: 'Please upload .txt, .docx, or .pdf files only.' });
      return;
    }

    if (isTxt) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const content = ev.target?.result;
        if (typeof content === 'string') {
          dispatch({ type: 'push', payload: sourceText });
          setSourceText(content.slice(0, MAX_CHARS));
          addToast({ type: 'success', message: `Uploaded ${file.name}` });
        }
      };
      reader.readAsText(file);
    } else {
      addToast({ type: 'info', message: 'DOCX/PDF parsing requires file server. Uploading as text.' });
    }

    e.target.value = '';
  }, [sourceText, setSourceText, addToast]);

  return (
    <div className="flex flex-col gap-2 h-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-muted dark:text-muted-dark uppercase tracking-wider">
            Source Text
          </label>
          {sourceText && (
            <span className="text-[10px] text-muted dark:text-muted-dark bg-border dark:bg-border-dark px-1.5 py-0.5 rounded">
              {words} words
            </span>
          )}
        </div>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="p-1.5 rounded-md text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer disabled:opacity-30"
            aria-label="Undo"
            title="Undo (Ctrl+Z)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".txt,.docx,.pdf"
            onChange={handleFileUpload}
            className="hidden"
            aria-label="Upload file"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="p-1.5 rounded-md text-muted dark:text-muted-dark hover:text-text dark:hover:text-text-dark hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-200 cursor-pointer"
            aria-label="Upload file"
            title="Upload .txt, .docx, or .pdf"
          >
            <Upload className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="relative flex-1">
        <textarea
          ref={textareaRef}
          id="source-text"
          value={sourceText}
          onChange={handleChange}
          onPaste={handlePaste}
          placeholder="Type or paste text here to translate..."
          maxLength={MAX_CHARS}
          rows={6}
          className="w-full h-full min-h-[160px] p-3.5 rounded-md border border-border dark:border-border-dark
            bg-surface dark:bg-surface-dark text-text dark:text-text-dark
            placeholder:text-muted/40 dark:placeholder:text-muted-dark/30
            text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-primary-400/30 focus:border-primary-400
            transition-all duration-200 scrollbar-thin"
          aria-label="Source text input"
          style={{ direction: 'ltr' }}
        />
      </div>

      {/* Character progress bar */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-1.5 rounded-full bg-border dark:bg-border-dark overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              progress > 90
                ? 'bg-red-500'
                : progress > 75
                  ? 'bg-amber-500'
                  : 'bg-primary-400'
            }`}
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
        <span
          className={`text-[11px] font-medium tabular-nums shrink-0 ${
            charsLeft <= 50
              ? 'text-red-500'
              : charsLeft <= 200
                ? 'text-amber-500'
                : 'text-muted dark:text-muted-dark'
          }`}
          aria-live="polite"
          aria-label={`${charsLeft} characters remaining`}
        >
          {charsLeft.toLocaleString()} chars
        </span>
      </div>
    </div>
  );
}
