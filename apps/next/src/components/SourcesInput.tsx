'use client';

import React, { useState, KeyboardEvent, ClipboardEvent } from 'react';
import { BookOpen, X, Plus, ExternalLink, Link2 } from 'lucide-react';
import { SourceItem } from '../types';
import { normalizeSourceItems } from '../lib/normalize-sources';

interface Props {
  sources: SourceItem[];
  onChange: (sources: SourceItem[]) => void;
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
  const [titleVal, setTitleVal] = useState('');
  const [urlVal, setUrlVal] = useState('');

  const addSource = (title: string, url: string) => {
    const titleText = title.trim();
    const urlText = url.trim();
    if (!titleText && !urlText) return;

    const merged = normalizeSourceItems([
      ...sources,
      { title: titleText || urlText, url: urlText || null },
    ]);
    onChange(merged);
    setTitleVal('');
    setUrlVal('');
  };

  const addRawText = (raw: string) => {
    const items = normalizeSourceItems(raw);
    if (items.length > 0) {
      onChange(normalizeSourceItems([...sources, ...items]));
    }
    setTitleVal('');
    setUrlVal('');
  };

  const removeSource = (index: number) => {
    onChange(sources.filter((_, i) => i !== index));
  };

  const handleTitleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSource(titleVal, urlVal);
    } else if (e.key === 'Backspace' && !titleVal && !urlVal && sources.length > 0) {
      removeSource(sources.length - 1);
    }
  };

  const handleUrlKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSource(titleVal, urlVal);
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (/[\r\n;]/.test(pasted)) {
      e.preventDefault();
      addRawText(pasted.split(/[\r\n;]+/).join('\n'));
    }
  };

  const handleRowBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    const nextTarget = e.relatedTarget as Node | null;
    if (nextTarget && e.currentTarget.contains(nextTarget)) return;
    if (titleVal.trim() || urlVal.trim()) {
      addSource(titleVal, urlVal);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="rounded-xl bg-white dark:bg-zinc-900/60 border border-stone-300 dark:border-white/10 focus-within:border-rose-500 dark:focus-within:border-pink-500/50 transition-colors p-2.5 space-y-2">
        {sources.length > 0 && (
          <ul className="space-y-1.5">
            {sources.map((src, idx) => (
              <li
                key={`${src.title}-${src.url ?? ''}-${idx}`}
                className="flex items-start gap-2 px-2.5 py-1.5 rounded-lg text-xs bg-indigo-50 dark:bg-indigo-500/10 text-indigo-800 dark:text-indigo-200 border border-indigo-200/90 dark:border-indigo-500/20"
              >
                {src.url ? (
                  <Link2 className="w-3 h-3 mt-0.5 shrink-0 text-indigo-600 dark:text-indigo-300" />
                ) : (
                  <BookOpen className="w-3 h-3 mt-0.5 shrink-0 text-indigo-600 dark:text-indigo-300" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-medium break-words" title={src.title}>
                    {src.title}
                  </p>
                  {src.url && (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-300 hover:underline break-all"
                    >
                      {src.url}
                      <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                    </a>
                  )}
                </div>
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => removeSource(idx)}
                    aria-label={`Remove source ${src.title}`}
                    className="hover:text-slate-900 dark:hover:text-white transition-colors shrink-0 mt-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}

        {!disabled && (
          <div
            onBlur={handleRowBlur}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
          >
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <BookOpen className="w-4 h-4 text-slate-400 dark:text-zinc-500 shrink-0" />
              <input
                type="text"
                value={titleVal}
                onChange={(e) => setTitleVal(e.target.value)}
                onKeyDown={handleTitleKeyDown}
                onPaste={handlePaste}
                placeholder={
                  sources.length === 0
                    ? 'Citation / title (e.g. RBI Annual Report 2026)'
                    : 'Add another citation...'
                }
                className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none py-0.5"
              />
            </div>
            <div className="flex items-center gap-2 sm:w-[42%]">
              <Link2 className="w-4 h-4 text-slate-400 dark:text-zinc-500 shrink-0" />
              <input
                type="url"
                value={urlVal}
                onChange={(e) => setUrlVal(e.target.value)}
                onKeyDown={handleUrlKeyDown}
                placeholder="URL (optional)"
                className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none py-0.5"
              />
            </div>
            {(titleVal.trim() || urlVal.trim()) && (
              <button
                type="button"
                onClick={() => addSource(titleVal, urlVal)}
                className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 dark:bg-white/15 dark:hover:bg-white/25 transition-colors shrink-0"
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
            {COMMON_SOURCE_PRESETS.filter((preset) => !sources.some((s) => s.title === preset))
              .slice(0, 4)
              .map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => addSource(preset, '')}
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
