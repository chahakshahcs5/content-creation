'use client';

import React, { useState, KeyboardEvent } from 'react';
import { Hash, X, Plus } from 'lucide-react';

interface Props {
  hashtags: string[];
  onChange: (tags: string[]) => void;
  disabled?: boolean;
}

const POPULAR_SUGGESTIONS = [
  'ai',
  'tech',
  'contentcreation',
  'creators',
  'instagram',
  'design',
  'productivity',
  'slides',
  'presentation',
];

export const HashtagInput: React.FC<Props> = ({ hashtags, onChange, disabled }) => {
  const [inputVal, setInputVal] = useState('');

  const addTag = (tag: string) => {
    const clean = tag.replace(/^#+/, '').trim().toLowerCase();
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
      <div className="flex flex-wrap items-center gap-2 p-2.5 min-h-[48px] rounded-xl bg-zinc-900/60 border border-white/10 focus-within:border-pink-500/50 transition-colors">
        {hashtags.map((tag, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-pink-500/10 text-pink-300 border border-pink-500/20"
          >
            <Hash className="w-3 h-3 text-pink-400" />
            <span>{tag}</span>
            {!disabled && (
              <button
                type="button"
                onClick={() => removeTag(idx)}
                className="hover:text-white transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </span>
        ))}

        {!disabled && (
          <div className="flex-1 min-w-[120px] flex items-center gap-1">
            <Hash className="w-3.5 h-3.5 text-zinc-500" />
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={() => inputVal && addTag(inputVal)}
              placeholder={hashtags.length === 0 ? 'Type tag and press enter...' : 'Add more...'}
              className="w-full bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Quick Suggestions */}
      {!disabled && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] text-zinc-500 mr-1">Suggestions:</span>
          {POPULAR_SUGGESTIONS.filter((s) => !hashtags.includes(s))
            .slice(0, 5)
            .map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => addTag(s)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 border border-white/5 transition-colors"
              >
                <Plus className="w-2.5 h-2.5" />
                <span>#{s}</span>
              </button>
            ))}
        </div>
      )}
    </div>
  );
};
