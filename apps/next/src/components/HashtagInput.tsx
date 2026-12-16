'use client';

import React, { useState, KeyboardEvent } from 'react';
import { Hash, X, Plus } from 'lucide-react';

interface Props {
  hashtags: string[];
  onChange: (tags: string[]) => void;
  disabled?: boolean;
}

const POPULAR_SUGGESTIONS = [
  'IndianEconomy',
  'IndiaGrowthStory',
  'IndiaStack',
  'UPSC',
  'DigitalIndia',
  'FintechIndia',
  'Infrastructure',
  'ISRO',
  'MakeInIndia',
];

export const HashtagInput: React.FC<Props> = ({ hashtags, onChange, disabled }) => {
  const [inputVal, setInputVal] = useState('');

  const addTag = (tag: string) => {
    const clean = tag.replace(/^#+/, '').trim();
    if (clean && !hashtags.includes(clean)) {
      onChange([...hashtags, clean]);
    }
    setInputVal('');
  };

  const removeTag = (index: number) => {
    onChange(hashtags.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (['Enter', ',', ' '].includes(e.key)) {
      e.preventDefault();
      addTag(inputVal);
    } else if (e.key === 'Backspace' && !inputVal && hashtags.length > 0) {
      removeTag(hashtags.length - 1);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2 p-2.5 min-h-[48px] rounded-xl bg-white dark:bg-zinc-900/60 border border-stone-300 dark:border-white/10 focus-within:border-rose-500 dark:focus-within:border-pink-500/50 transition-colors">
        {hashtags.map((tag, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 dark:bg-pink-500/10 text-rose-700 dark:text-pink-300 border border-rose-200 dark:border-pink-500/20"
          >
            <Hash className="w-3 h-3 text-rose-500 dark:text-pink-400" />
            <span>{tag}</span>
            {!disabled && (
              <button
                type="button"
                onClick={() => removeTag(idx)}
                className="hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </span>
        ))}

        {!disabled && (
          <div className="flex-1 min-w-[140px] flex items-center gap-1">
            <Hash className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500" />
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={() => inputVal && addTag(inputVal)}
              placeholder={hashtags.length === 0 ? 'Type up to 5 hashtags and press Enter...' : 'Add hashtag...'}
              className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none"
            />
          </div>
        )}
      </div>

      {!disabled && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-500 mr-1">Suggestions:</span>
            {POPULAR_SUGGESTIONS.filter((s) => !hashtags.includes(s))
              .slice(0, 5)
              .map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => addTag(s)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-stone-100 dark:bg-zinc-800/80 hover:bg-stone-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 border border-stone-200 dark:border-white/5 transition-colors"
                >
                  <Plus className="w-2.5 h-2.5" />
                  <span>#{s}</span>
                </button>
              ))}
          </div>
          <span
            className={`text-[11px] font-semibold ${
              hashtags.length > 5 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400 dark:text-zinc-500'
            }`}
          >
            {hashtags.length} / 5 recommended
          </span>
        </div>
      )}
    </div>
  );
};
