'use client';

import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Layers,
  Moon,
  Palette,
  Search,
  Sparkles,
  Sun,
  Wand2,
} from 'lucide-react';
import type { BrandThemeRecord } from '@/types/studio';

interface ThemePickerProps {
  themes: BrandThemeRecord[];
  value: string; // brand_key or 'auto'
  onChange: (brandKey: string) => void;
  recommendedKeys?: string[];
  allowAuto?: boolean;
  autoResolvedTheme?: BrandThemeRecord;
  title?: string;
  compactQuickCount?: number;
}

const ThemeSpecimenThumb: React.FC<{
  theme: BrandThemeRecord;
  size?: 'sm' | 'md';
}> = ({ theme, size = 'md' }) => {
  const pal = theme.palette;
  const cardStyle = theme.theme_config?.cardStyle || 'rounded';
  const isSharp = cardStyle === 'brutalist-shadow' || cardStyle === 'editorial-flat';
  const isGlass = cardStyle === 'glass-frost';
  const hasLeftBar = cardStyle === 'left-accent-bar';
  const isDouble = cardStyle === 'double-frame';

  const dims = size === 'sm' ? 'w-10 h-8 rounded-lg' : 'w-14 h-11 rounded-xl';

  return (
    <div
      className={`${dims} relative overflow-hidden shrink-0 flex items-center justify-center border shadow-sm`}
      style={{
        backgroundColor: pal.canvasBg,
        borderColor: pal.surfaceBorder,
        borderRadius: isSharp ? '6px' : undefined,
      }}
    >
      {/* Subtle pattern / mood hint */}
      <div
        className="absolute -right-2 -top-2 w-6 h-6 rounded-full opacity-35 pointer-events-none"
        style={{ backgroundColor: pal.secondary }}
      />
      <div
        className="relative w-[72%] h-[68%] flex flex-col justify-between px-1.5 py-1 border overflow-hidden"
        style={{
          backgroundColor: isGlass ? `${pal.surfaceBg}CC` : pal.surfaceBg,
          borderColor: cardStyle === 'brutalist-shadow' ? pal.inkStrong : pal.surfaceBorder,
          borderRadius: isSharp ? '3px' : '5px',
          boxShadow:
            cardStyle === 'brutalist-shadow'
              ? `2px 2px 0 ${pal.accent}`
              : isDouble
              ? `inset 0 0 0 1px ${pal.accent}`
              : undefined,
        }}
      >
        {hasLeftBar && (
          <span
            className="absolute left-0 top-0 bottom-0 w-1"
            style={{ backgroundColor: pal.accent }}
          />
        )}
        <div className="flex items-center justify-between gap-0.5">
          <span
            className="text-[9px] font-black leading-none tracking-tight"
            style={{
              color: pal.inkStrong,
              fontFamily:
                theme.theme_config?.fontStyle === 'editorial-serif'
                  ? 'Georgia, serif'
                  : theme.theme_config?.fontStyle === 'tech-mono'
                  ? 'monospace'
                  : 'inherit',
            }}
          >
            Aa
          </span>
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ backgroundColor: pal.gold || pal.secondary }}
          />
        </div>
        <div className="flex items-center gap-0.5">
          <span className="h-1 flex-1 rounded-full" style={{ backgroundColor: pal.accent }} />
          <span className="h-1 w-2 rounded-full" style={{ backgroundColor: pal.secondary }} />
        </div>
      </div>
    </div>
  );
};

export const ThemePicker: React.FC<ThemePickerProps> = ({
  themes,
  value,
  onChange,
  recommendedKeys = [],
  allowAuto = false,
  autoResolvedTheme,
  title = 'Theme & Background Look',
  compactQuickCount = 5,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [search, setSearch] = useState('');
  const [polarityTab, setPolarityTab] = useState<'all' | 'recommended' | 'light' | 'dark'>('all');
  const [familyFilter, setFamilyFilter] = useState<string>('all');

  const activeTheme = useMemo(() => {
    if (value === 'auto' && autoResolvedTheme) return autoResolvedTheme;
    return themes.find((t) => t.brand_key === value) || themes[0];
  }, [themes, value, autoResolvedTheme]);

  const styleFamilies = useMemo(() => {
    const counts = new Map<string, number>();
    themes.forEach((t) => {
      const fam = t.style_family || 'editorial';
      counts.set(fam, (counts.get(fam) || 0) + 1);
    });
    return ['all', ...Array.from(counts.keys()).sort()];
  }, [themes]);

  const quickThemes = useMemo(() => {
    const picked: BrandThemeRecord[] = [];
    const seen = new Set<string>();
    const addIfMissing = (th?: BrandThemeRecord) => {
      if (!th || seen.has(th.brand_key)) return;
      seen.add(th.brand_key);
      picked.push(th);
    };

    if (activeTheme) addIfMissing(activeTheme);
    recommendedKeys.forEach((k) => addIfMissing(themes.find((t) => t.brand_key === k)));

    // Add diverse light/dark signature picks so quick strip spans contrasting styles cleanly
    const lightPick = themes.find((t) => t.polarity === 'light' && !seen.has(t.brand_key));
    const darkPick = themes.find((t) => t.polarity === 'dark' && !seen.has(t.brand_key));
    addIfMissing(lightPick);
    addIfMissing(darkPick);

    for (const t of themes) {
      if (picked.length >= compactQuickCount) break;
      addIfMissing(t);
    }
    return picked.slice(0, compactQuickCount);
  }, [themes, activeTheme, recommendedKeys, compactQuickCount]);

  const filteredThemes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return themes.filter((t) => {
      if (polarityTab === 'light' && t.polarity !== 'light') return false;
      if (polarityTab === 'dark' && t.polarity !== 'dark') return false;
      if (polarityTab === 'recommended' && !recommendedKeys.includes(t.brand_key)) return false;
      if (familyFilter !== 'all' && t.style_family !== familyFilter) return false;
      if (q) {
        const hay = `${t.name} ${t.brand_key} ${t.style_family} ${t.description} ${t.theme_config?.cardStyle || ''} ${t.theme_config?.pattern || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [themes, polarityTab, familyFilter, search, recommendedKeys]);

  if (!activeTheme) return null;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400 flex items-center gap-1.5">
          <Palette className="w-3.5 h-3.5" />
          <span>{title}</span>
        </label>
        <div className="flex items-center gap-1.5">
          {allowAuto && (
            <button
              type="button"
              onClick={() => onChange('auto')}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border transition-all ${
                value === 'auto'
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                  : 'border-stone-200 dark:border-white/10 text-slate-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800'
              }`}
            >
              <Wand2 className="w-3 h-3" />
              <span>Auto Vibe</span>
            </button>
          )}
          <span className="text-[11px] font-semibold text-slate-400 dark:text-zinc-500">
            {themes.length} themes
          </span>
        </div>
      </div>

      {/* Active Selected Theme Showcase Card */}
      <div className="p-2.5 rounded-2xl bg-white dark:bg-zinc-950 border border-stone-200/90 dark:border-white/10 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <ThemeSpecimenThumb theme={activeTheme} size="md" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {value === 'auto' ? `Auto · ${activeTheme.name}` : activeTheme.name}
                </span>
                {recommendedKeys.includes(activeTheme.brand_key) && (
                  <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30">
                    Suggested
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-stone-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
                  {activeTheme.polarity === 'dark' ? (
                    <Moon className="w-2.5 h-2.5" />
                  ) : (
                    <Sun className="w-2.5 h-2.5" />
                  )}
                  {activeTheme.polarity}
                </span>
                <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-rose-50 dark:bg-pink-500/15 text-rose-700 dark:text-pink-300">
                  {activeTheme.style_family}
                </span>
                {activeTheme.theme_config?.cardStyle && (
                  <span className="text-[10px] font-mono text-slate-500 dark:text-zinc-400">
                    {activeTheme.theme_config.cardStyle}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
              expanded
                ? 'bg-slate-900 text-white border-slate-900 dark:bg-pink-600 dark:border-pink-500'
                : 'bg-stone-50 dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 border-stone-200 dark:border-white/10 hover:bg-stone-100 dark:hover:bg-zinc-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{expanded ? 'Hide Grid' : 'Browse All'}</span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Wrapped Quick-Pick Visual Chips (Zero Horizontal Scrollbar!) */}
        {!expanded && quickThemes.length > 1 && (
          <div className="mt-2.5 pt-2.5 border-t border-stone-100 dark:border-white/5 flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mr-0.5">
              Quick Picks:
            </span>
            {quickThemes.map((th) => {
              const isSelected =
                value === th.brand_key || (value === 'auto' && th.brand_key === activeTheme.brand_key);
              return (
                <button
                  key={th.brand_key}
                  type="button"
                  onClick={() => onChange(th.brand_key)}
                  title={`${th.name} (${th.style_family} · ${th.polarity})`}
                  className={`group inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-xl border text-[11px] font-semibold transition-all ${
                    isSelected
                      ? 'border-rose-500 bg-rose-50/90 text-rose-800 dark:bg-pink-500/15 dark:text-pink-200 shadow-sm'
                      : 'border-stone-200/80 dark:border-white/10 bg-stone-50/70 dark:bg-zinc-900/70 text-slate-700 dark:text-zinc-300 hover:border-stone-300 hover:bg-white dark:hover:bg-zinc-900'
                  }`}
                >
                  <span className="flex items-center -space-x-1">
                    <span
                      className="w-3 h-3 rounded-full border border-black/20"
                      style={{ backgroundColor: th.palette.canvasBg }}
                    />
                    <span
                      className="w-3 h-3 rounded-full border border-white/80 dark:border-zinc-900"
                      style={{ backgroundColor: th.palette.accent }}
                    />
                    <span
                      className="w-3 h-3 rounded-full border border-white/80 dark:border-zinc-900"
                      style={{ backgroundColor: th.palette.secondary }}
                    />
                  </span>
                  <span className="truncate max-w-[125px]">{th.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Expandable Searchable Specimen Grid Drawer */}
      {expanded && (
        <div className="p-3 rounded-2xl bg-stone-50/90 dark:bg-zinc-950/80 border border-stone-200 dark:border-white/10 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[170px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search theme name or style (glass, blueprint, neon)..."
                className="w-full pl-8 pr-2.5 py-1.5 rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-rose-400"
              />
            </div>

            <select
              value={familyFilter}
              onChange={(e) => setFamilyFilter(e.target.value)}
              aria-label="Filter theme style family"
              className="px-2.5 py-1.5 rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 text-xs font-semibold text-slate-700 dark:text-zinc-200"
            >
              {styleFamilies.map((fam) => (
                <option key={fam} value={fam}>
                  {fam === 'all' ? 'All Looks' : fam}
                </option>
              ))}
            </select>
          </div>

          {/* Polarity & Curated Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {([
              { id: 'all', label: `All (${themes.length})` },
              ...(recommendedKeys.length > 0
                ? [{ id: 'recommended' as const, label: `Best Match (${recommendedKeys.length})` }]
                : []),
              { id: 'light', label: 'Light' },
              { id: 'dark', label: 'Dark' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPolarityTab(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  polarityTab === tab.id
                    ? 'bg-slate-900 text-white dark:bg-pink-600'
                    : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 border border-stone-200 dark:border-white/10 hover:bg-stone-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* 2-Column Visual Specimen Grid (Vertical Scroll Only, Zero Horizontal Scroll!) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
            {filteredThemes.length === 0 ? (
              <div className="col-span-full py-6 text-center text-xs text-slate-500 dark:text-zinc-400">
                No themes matched that filter.
              </div>
            ) : (
              filteredThemes.map((th) => {
                const selected = th.brand_key === value;
                const isRec = recommendedKeys.includes(th.brand_key);
                return (
                  <button
                    key={th.brand_key}
                    type="button"
                    onClick={() => {
                      onChange(th.brand_key);
                      setExpanded(false);
                    }}
                    className={`group flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all ${
                      selected
                        ? 'border-rose-500 bg-rose-50/70 dark:bg-pink-500/15 ring-1 ring-rose-500/25'
                        : 'border-stone-200/90 dark:border-white/10 bg-white dark:bg-zinc-900 hover:border-slate-300 dark:hover:border-white/25 hover:shadow-sm'
                    }`}
                  >
                    <ThemeSpecimenThumb theme={th} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {th.name}
                        </span>
                        {selected && (
                          <Check className="w-3.5 h-3.5 text-rose-600 dark:text-pink-400 shrink-0" />
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400 truncate">
                          {th.style_family} · {th.polarity}
                        </span>
                        {isRec && (
                          <Sparkles className="w-2.5 h-2.5 text-amber-500 shrink-0" aria-label="Recommended" />
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
