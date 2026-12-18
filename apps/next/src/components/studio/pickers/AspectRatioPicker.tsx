'use client';

import React, { useEffect, useState } from 'react';
import { ASPECT_PRESETS, resolveAspectSpec } from '@/lib/studio/aspects';
import type { AspectRatioPreset, AspectSpec } from '@/types/studio';
import { Maximize, SlidersHorizontal } from 'lucide-react';

interface AspectRatioPickerProps {
  value: AspectSpec;
  onChange: (next: AspectSpec) => void;
  compact?: boolean;
}

export const AspectRatioPicker: React.FC<AspectRatioPickerProps> = ({
  value,
  onChange,
  compact = false,
}) => {
  const [showCustom, setShowCustom] = useState(value.key === 'custom');
  const [customW, setCustomW] = useState<string>(String(value.width));
  const [customH, setCustomH] = useState<string>(String(value.height));
  const [ratioText, setRatioText] = useState<string>(value.ratioText);

  useEffect(() => {
    setCustomW(String(value.width));
    setCustomH(String(value.height));
    setRatioText(value.ratioText);
    if (value.key === 'custom') setShowCustom(true);
  }, [value.key, value.width, value.height, value.ratioText]);

  const applyCustomPixels = () => {
    const w = parseInt(customW, 10);
    const h = parseInt(customH, 10);
    if (Number.isFinite(w) && Number.isFinite(h) && w >= 480 && h >= 480) {
      const next = resolveAspectSpec('custom', w, h);
      onChange(next);
      setRatioText(next.ratioText);
    }
  };

  const applyCustomRatio = () => {
    const next = resolveAspectSpec(ratioText);
    setCustomW(String(next.width));
    setCustomH(String(next.height));
    onChange(next);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap gap-1.5">
        {ASPECT_PRESETS.map((preset) => {
          const active = value.key === preset.key && !showCustom;
          return (
            <button
              key={preset.key}
              type="button"
              onClick={() => {
                setShowCustom(false);
                onChange(resolveAspectSpec(preset.key));
              }}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                active
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-pink-600 dark:border-pink-500 shadow-sm'
                  : 'bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-stone-200 dark:border-white/10 hover:bg-stone-50 dark:hover:bg-zinc-800'
              }`}
            >
              <span>{compact ? preset.key.toUpperCase() : preset.shortLabel}</span>
              {!compact && (
                <span className="text-[10px] opacity-70 font-mono">
                  {preset.width}×{preset.height}
                </span>
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setShowCustom((prev) => !prev)}
          className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all inline-flex items-center gap-1.5 ${
            showCustom || value.key === 'custom'
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
              : 'bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-stone-200 dark:border-white/10 hover:bg-stone-50 dark:hover:bg-zinc-800'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Custom</span>
        </button>
      </div>

      {(showCustom || value.key === 'custom') && (
        <div className="p-3 rounded-2xl bg-stone-50 dark:bg-zinc-900/70 border border-stone-200 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Custom Ratio (e.g. 3:4, 21:9)
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={ratioText}
                onChange={(e) => setRatioText(e.target.value)}
                placeholder="3:4"
                className="flex-1 px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10 text-slate-900 dark:text-white font-mono"
              />
              <button
                type="button"
                onClick={applyCustomRatio}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Apply
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1">
              <Maximize className="w-3 h-3" /> Exact Pixels (480–3840)
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={480}
                max={3840}
                value={customW}
                onChange={(e) => setCustomW(e.target.value)}
                className="w-20 px-2 py-1.5 rounded-lg text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10 text-slate-900 dark:text-white font-mono"
              />
              <span className="text-xs text-slate-400">×</span>
              <input
                type="number"
                min={480}
                max={3840}
                value={customH}
                onChange={(e) => setCustomH(e.target.value)}
                className="w-20 px-2 py-1.5 rounded-lg text-xs bg-white dark:bg-zinc-950 border border-stone-200 dark:border-white/10 text-slate-900 dark:text-white font-mono"
              />
              <button
                type="button"
                onClick={applyCustomPixels}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900"
              >
                Set
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
