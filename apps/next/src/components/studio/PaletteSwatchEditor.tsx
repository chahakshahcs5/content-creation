'use client';

import React from 'react';
import { RotateCcw } from 'lucide-react';
import type { ThemePalette } from '@/types/studio';

export interface PaletteColorOverrides {
  canvasBg?: string;
  accent?: string;
  secondary?: string;
  gold?: string;
  ink?: string;
}

export function buildColorQueryString(overrides?: PaletteColorOverrides): string {
  if (!overrides) return '';
  const p = new URLSearchParams();
  if (overrides.canvasBg) p.set('bgColor', overrides.canvasBg);
  if (overrides.accent) p.set('accent', overrides.accent);
  if (overrides.secondary) p.set('secondary', overrides.secondary);
  if (overrides.gold) p.set('gold', overrides.gold);
  if (overrides.ink) p.set('fontColor', overrides.ink);
  return p.toString();
}

export type EditableColorRole = keyof PaletteColorOverrides;

const COLOR_SLOTS: Array<{
  key: EditableColorRole;
  shortLabel: string;
  label: string;
  hint: string;
  isFont?: boolean;
}> = [
  { key: 'canvasBg', shortLabel: 'BG', label: 'Background', hint: 'Canvas & card surface tint' },
  { key: 'accent', shortLabel: 'Primary', label: 'Primary', hint: 'Primary shapes, badges & bars' },
  { key: 'secondary', shortLabel: 'Second', label: 'Secondary', hint: 'Secondary split & stripe contrast' },
  { key: 'gold', shortLabel: 'Highlight', label: 'Highlight', hint: 'Bookmarks, dividers & warm accents' },
  { key: 'ink', shortLabel: 'Font', label: 'Font Color', hint: 'All headline & body typography', isFont: true },
];

export function normalizeHexInput(val: string | undefined | null, fallback = '#0F172A'): string {
  const clean = String(val || '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(clean)) return clean;
  if (/^#[0-9a-fA-F]{3}$/.test(clean)) {
    return `#${clean[1]}${clean[1]}${clean[2]}${clean[2]}${clean[3]}${clean[3]}`;
  }
  return fallback;
}

export function resolveSlotHex(
  palette: ThemePalette,
  overrides: PaletteColorOverrides | undefined,
  key: EditableColorRole
): string {
  const over = overrides?.[key];
  if (over && /^#[0-9a-fA-F]{3,6}$/.test(over)) {
    return normalizeHexInput(over);
  }
  if (key === 'ink') return normalizeHexInput(palette.inkStrong || palette.ink, '#0F172A');
  if (key === 'gold') return normalizeHexInput(palette.gold || palette.accent, '#D97706');
  return normalizeHexInput(palette[key], '#0F172A');
}

export function contrastInkForDot(hex: string): string {
  const clean = normalizeHexInput(hex).replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 145 ? '#0F172A' : '#FFFFFF';
}

interface PaletteSwatchEditorProps {
  basePalette: ThemePalette;
  overrides?: PaletteColorOverrides;
  onChange: (next: PaletteColorOverrides) => void;
  mode?: 'compact' | 'panel';
  title?: string;
}

export const PaletteSwatchEditor: React.FC<PaletteSwatchEditorProps> = ({
  basePalette,
  overrides = {},
  onChange,
  mode = 'compact',
  title,
}) => {
  const hasAnyOverride = COLOR_SLOTS.some((s) => Boolean(overrides[s.key]));

  const updateKey = (key: EditableColorRole, val: string) => {
    if (overrides[key]?.toLowerCase() === val.toLowerCase()) return;
    onChange({ ...overrides, [key]: val });
  };

  const resetAll = () => {
    onChange({});
  };

  if (mode === 'compact') {
    return (
      <div className="flex flex-wrap items-start gap-2">
        {COLOR_SLOTS.map((slot) => {
          const val = resolveSlotHex(basePalette, overrides, slot.key);
          const isChanged = Boolean(overrides[slot.key]);
          const fg = contrastInkForDot(val);
          return (
            <label
              key={slot.key}
              title={`${slot.label}: ${val} — ${slot.hint} (Click to change)`}
              className="group relative flex flex-col items-center gap-0.5 cursor-pointer select-none"
            >
              <span
                className={`relative inline-flex items-center justify-center w-6 h-6 rounded-full transition-transform group-hover:scale-110 border ${
                  isChanged
                    ? 'ring-2 ring-rose-500 ring-offset-1 dark:ring-offset-zinc-900 border-white/80'
                    : 'border-black/20 dark:border-white/25'
                }`}
                style={{ backgroundColor: val }}
              >
                {slot.isFont && (
                  <span
                    className="text-[9px] font-black leading-none select-none pointer-events-none"
                    style={{ color: fg }}
                  >
                    A
                  </span>
                )}
                <input
                  type="color"
                  value={val}
                  aria-label={`Change ${slot.label}`}
                  onInput={(e) => updateKey(slot.key, e.currentTarget.value)}
                  onChange={(e) => updateKey(slot.key, e.currentTarget.value)}
                  className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                />
              </span>
              <span
                className={`text-[9px] font-bold uppercase tracking-tight leading-none ${
                  isChanged
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-500 dark:text-zinc-400'
                }`}
              >
                {slot.shortLabel}
              </span>
            </label>
          );
        })}
        {hasAnyOverride && (
          <button
            type="button"
            onClick={resetAll}
            title="Reset custom colors to theme defaults"
            className="mt-0.5 inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>Reset</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
            {title || 'Customize Palette & Font Colors'}
          </span>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400">
            <strong className="font-semibold">BG</strong> = canvas · <strong className="font-semibold">Primary</strong> = main accents · <strong className="font-semibold">Second</strong> = contrast bars · <strong className="font-semibold">Highlight</strong> = tabs & rules · <strong className="font-semibold">Font</strong> = all text.
          </p>
        </div>
        {hasAnyOverride && (
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset All</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {COLOR_SLOTS.map((slot) => {
          const val = resolveSlotHex(basePalette, overrides, slot.key);
          const isChanged = Boolean(overrides[slot.key]);
          const fg = contrastInkForDot(val);
          return (
            <label
              key={slot.key}
              title={slot.hint}
              className={`relative flex flex-col justify-between gap-1.5 px-2.5 py-2 rounded-xl border cursor-pointer transition-all bg-white dark:bg-zinc-950 ${
                isChanged
                  ? 'border-rose-500 ring-1 ring-rose-500/30'
                  : 'border-stone-200 dark:border-white/10 hover:border-stone-300'
              }`}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="w-5 h-5 rounded-md border border-black/15 shrink-0 flex items-center justify-center text-[9px] font-black"
                  style={{ backgroundColor: val, color: fg }}
                >
                  {slot.isFont ? 'Aa' : ''}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-tight text-slate-700 dark:text-zinc-200 leading-none whitespace-nowrap">
                  {slot.shortLabel}
                </span>
              </div>
              <span className="block text-[10px] font-mono text-slate-500 dark:text-zinc-400 uppercase leading-none">
                {val}
              </span>
              <input
                type="color"
                value={val}
                aria-label={slot.label}
                onInput={(e) => updateKey(slot.key, e.currentTarget.value)}
                onChange={(e) => updateKey(slot.key, e.currentTarget.value)}
                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
              />
            </label>
          );
        })}
      </div>
    </div>
  );
};
