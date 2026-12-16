'use client';

import React, { useState, KeyboardEvent, ClipboardEvent } from 'react';
import { BookOpen, X, Plus, ExternalLink } from 'lucide-react';
import { normalizeSources } from '../lib/normalize-sources';

interface Props {
  sources: string[];
  onChange: (sources: string[]) => void;
  disabled?: boolean;
  compact?: boolean;
}

const COMMON_SOURCE_PRESETS = [
  'PIB Press Releases',
  'RBI Annual Report / Bulletins',
  'Economic Survey / Union Budget',
  'Ministry of Commerce (DGCI&S)',
  'World Bank / IMF Data',
];

export const SourcesInput: React.FC<Props> = ({ sources, onChange, disabled, compact = false }) => {
  const [inputVal, setInputVal] = useState('');

  const addSourcesFromText = (raw: string) => {
    const items = normalizeSources(raw);
    if (items.length > 0) {
      const merged = normalizeSources([...sources, ...items]);
      onChange(merged);
    }
    setInputVal('');
  };

  const removeSource = (index: number) => {
    onChange(sources.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ';') {
      e.preventDefault();
      if (inputVal.trim()) {
        addSourcesFromText(inputVal);
      }
    } else if (e.key === 'Backspace' && !inputVal && sources.length > 0) {
      removeSource(sources.length - 1);
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (/[\r\n|;]/.test(pasted)) {
      e.preventDefault();
      addSourcesFromText(pasted);
    }
  };

  const isUrl = (text: string) => /^https?:\/\//i.test(text.trim());

  return (
    <div className="space-y-2.5">
      <div className="rounded-xl bg-white dark:bg-zinc-900/60 border border-stone-300 dark:border-white/10 focus-within:border-rose-500 dark:focus-within:border-pink-500/50 transition-colors p-2.5 space-y-2">
        {sources.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {sources.map((src, idx) => (
              <span
                key={`${src}-${idx}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-indigo-50 dark:bg-indigo-500/10 text-indigo-800 dark:text-indigo-200 border border-indigo-200/90 dark:border-indigo-500/20 max-w-full"
              >
                {isUrl(src) ? (
                  <ExternalLink className="w-3 h-3 shrink-0 text-indigo-600 dark:text-indigo-300" />
                ) : (
                  <BookOpen className="w-3 h-3 shrink-0 text-indigo-600 dark:text-indigo-300" />
                )}
                <span className="truncate max-w-[280px]" title={src}>
                  {src}
                </span>
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => removeSource(idx)}
                    aria-label={`Remove source ${src}`}
                    className="hover:text-slate-900 dark:hover:text-white transition-colors shrink-0"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </span>
            ))}
          </div>
        )}

        {!disabled && (
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-slate-400 dark:text-zinc-500 shrink-0" />
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              onBlur={() => inputVal.trim() && addSourcesFromText(inputVal)}
              placeholder={
                sources.length === 0
                  ? 'Add source or URL (e.g. RBI Annual Report 2026) and press Enter...'
                  : 'Add another source (separate multiple with ; or new lines on paste)...'
              }
              className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none py-0.5"
            />
            {inputVal.trim() && (
              <button
                type="button"
                onClick={() => addSourcesFromText(inputVal)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 dark:bg-white/15 dark:hover:bg-white/25 transition-colors shrink-0"
              >
                <Plus className="w-3 h-3" />
                Add
              </button>
            )}
          </div>
        )}
      </div>

      {!disabled && !compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-500 mr-1">
              Quick citations:
            </span>
            {COMMON_SOURCE_PRESETS.filter((preset) => !sources.includes(preset))
              .slice(0, 4)
              .map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => addSourcesFromText(preset)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-stone-100 dark:bg-zinc-800/80 hover:bg-stone-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 border border-stone-200 dark:border-white/5 transition-colors"
                >
                  <Plus className="w-2.5 h-2.5" />
                  <span>{preset}</span>
                </button>
              ))}
          </div>
          <span className="text-[11px] font-semibold text-slate-400 dark:text-zinc-500">
            {sources.length} {sources.length === 1 ? 'source' : 'sources'} attached
          </span>
        </div>
      )}
    </div>
  );
};
