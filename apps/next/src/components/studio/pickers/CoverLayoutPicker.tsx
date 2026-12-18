'use client';

import React, { useMemo, useState } from 'react';
import { Sparkles, LayoutTemplate } from 'lucide-react';
import {
  COVER_STYLES,
  getKeywordCoverEdition,
  getKeywordSpec,
} from '@/lib/studio/catalog';
import type { CoverStyleKey, KeywordSlug } from '@/types/studio';

export const CORE_COVER_STYLE_KEYS: ReadonlySet<CoverStyleKey> = new Set<CoverStyleKey>([
  'hero',
  'split',
  'spotlight',
  'diagonal',
  'sidebar',
  'journal',
  'badge',
  'dashboard',
  'index',
  'frame',
  'quote-card',
]);

export const SIGNATURE_COVER_STYLE_KEYS: ReadonlySet<CoverStyleKey> = new Set<CoverStyleKey>([
  'masthead',
  'monograph',
  'blueprint',
]);

const STYLE_HINTS: Partial<Record<CoverStyleKey, string>> = {
  hero: 'Minimal',
  split: 'Top slab',
  spotlight: 'Framed',
  diagonal: 'Angled slash',
  sidebar: 'Left rail',
  journal: 'Broadsheet',
  badge: 'Keynote card',
  dashboard: 'Data sheet',
  index: 'Index ledger',
  frame: 'Architect frame',
  'quote-card': 'Pull quote',
};

interface CoverLayoutPickerProps {
  value: CoverStyleKey;
  keywordSlug: KeywordSlug | string;
  onChange: (styleKey: CoverStyleKey) => void;
  compact?: boolean;
  label?: string;
}

function CoverMiniWireframe({
  styleKey,
  active,
}: {
  styleKey: CoverStyleKey;
  active: boolean;
}) {
  const accent = active ? 'currentColor' : '#f43f5e';
  const muted = active ? 'currentColor' : '#94a3b8';

  return (
    <svg
      viewBox="0 0 28 34"
      className="w-6 h-7 shrink-0 rounded-[4px] border border-black/10 dark:border-white/10 bg-white/70 dark:bg-zinc-900/70"
      aria-hidden="true"
    >
      {styleKey === 'hero' && (
        <>
          <rect x="4" y="6" width="12" height="2.4" rx="1.2" fill={accent} />
          <rect x="4" y="10.5" width="20" height="3.2" rx="1" fill={muted} opacity="0.85" />
          <rect x="4" y="15.2" width="15" height="2.2" rx="1" fill={muted} opacity="0.5" />
          <rect x="4" y="20" width="20" height="9" rx="2" fill={accent} opacity="0.22" stroke={accent} strokeWidth="0.9" />
        </>
      )}
      {styleKey === 'split' && (
        <>
          <rect x="1" y="1" width="26" height="16" rx="2.5" fill={accent} opacity="0.88" />
          <rect x="4" y="6" width="18" height="3" rx="1" fill="#ffffff" />
          <rect x="4" y="11" width="12" height="2" rx="1" fill="#ffffff" opacity="0.7" />
          <rect x="4" y="20" width="20" height="10" rx="2" fill={muted} opacity="0.28" />
        </>
      )}
      {styleKey === 'spotlight' && (
        <>
          <rect x="2.5" y="3" width="23" height="28" rx="2.5" fill="none" stroke={accent} strokeWidth="1.2" opacity="0.85" />
          <rect x="6" y="7.5" width="16" height="2.8" rx="1" fill={muted} opacity="0.85" />
          <rect x="8" y="12" width="12" height="2" rx="1" fill={muted} opacity="0.55" />
          <circle cx="14" cy="22.5" r="5" fill={accent} opacity="0.28" stroke={accent} strokeWidth="0.9" />
        </>
      )}
      {styleKey === 'diagonal' && (
        <>
          <polygon points="1,20 27,13 27,33 1,33" fill={accent} opacity="0.28" />
          <line x1="1" y1="20" x2="27" y2="13" stroke={accent} strokeWidth="1.4" />
          <rect x="3.5" y="6" width="17" height="3" rx="1" fill={muted} opacity="0.85" />
          <rect x="3.5" y="10.5" width="12" height="2" rx="1" fill={muted} opacity="0.5" />
          <rect x="4" y="19" width="20" height="10" rx="2" fill="#ffffff" stroke={accent} strokeWidth="1" opacity="0.9" />
        </>
      )}
      {styleKey === 'sidebar' && (
        <>
          <rect x="2" y="3" width="6.5" height="28" rx="1.5" fill={muted} opacity="0.88" />
          <rect x="8" y="4" width="1.2" height="26" fill={accent} />
          <rect x="11.5" y="6" width="13.5" height="3" rx="1" fill={muted} opacity="0.8" />
          <rect x="11.5" y="10.5" width="10" height="2" rx="1" fill={muted} opacity="0.45" />
          <rect x="11.5" y="18" width="13.5" height="12" rx="2" fill={accent} opacity="0.2" stroke={accent} strokeWidth="0.9" />
        </>
      )}
      {styleKey === 'journal' && (
        <>
          <line x1="3" y1="5" x2="25" y2="5" stroke={muted} strokeWidth="1.4" />
          <rect x="3" y="7.5" width="22" height="3.2" rx="0.8" fill={muted} opacity="0.85" />
          <line x1="3" y1="13" x2="25" y2="13" stroke={accent} strokeWidth="1" />
          <line x1="13.5" y1="14.5" x2="13.5" y2="30" stroke={muted} strokeWidth="0.8" opacity="0.5" />
          <rect x="3" y="16" width="8.5" height="7" rx="1" fill={muted} opacity="0.28" />
          <rect x="15.5" y="16" width="9.5" height="13" rx="1.5" fill={accent} opacity="0.22" stroke={accent} strokeWidth="0.9" />
        </>
      )}
      {styleKey === 'badge' && (
        <>
          <rect x="6" y="5" width="16" height="2.8" rx="1" fill={muted} opacity="0.85" />
          <rect x="9" y="9" width="10" height="1.8" rx="0.9" fill={muted} opacity="0.5" />
          <rect x="3.5" y="14.5" width="21" height="14.5" rx="3" fill={accent} opacity="0.16" stroke={accent} strokeWidth="1.1" />
          <circle cx="6.5" cy="17.5" r="0.9" fill={accent} />
          <circle cx="9.2" cy="17.5" r="0.9" fill={muted} />
        </>
      )}
      {styleKey === 'dashboard' && (
        <>
          <rect x="2.5" y="3" width="23" height="28" rx="2.5" fill="none" stroke={accent} strokeWidth="1.2" opacity="0.85" />
          <circle cx="5.5" cy="6.5" r="0.9" fill={accent} />
          <circle cx="8.5" cy="6.5" r="0.9" fill={muted} />
          <rect x="12" y="5.5" width="10" height="1.6" rx="0.8" fill={muted} opacity="0.6" />
          <line x1="4.5" y1="9" x2="23.5" y2="9" stroke={muted} strokeWidth="0.7" opacity="0.5" />
          <rect x="4.5" y="11.5" width="9" height="2.6" rx="1" fill={muted} opacity="0.85" />
          <rect x="4.5" y="15.5" width="6" height="1.6" rx="0.8" fill={muted} opacity="0.45" />
          <rect x="4.5" y="19" width="5.5" height="4" rx="1" fill={accent} opacity="0.25" stroke={accent} strokeWidth="0.7" />
          <rect x="11" y="19" width="5.5" height="4" rx="1" fill={accent} opacity="0.25" stroke={accent} strokeWidth="0.7" />
          <rect x="17.5" y="19" width="5.5" height="4" rx="1" fill={accent} opacity="0.25" stroke={accent} strokeWidth="0.7" />
          <rect x="4.5" y="25.5" width="3" height="3" rx="0.5" fill={muted} opacity="0.5" />
          <rect x="9" y="24.5" width="3" height="4" rx="0.5" fill={accent} opacity="0.7" />
          <rect x="13.5" y="25.5" width="3" height="3" rx="0.5" fill={muted} opacity="0.5" />
          <rect x="18" y="23.5" width="3" height="5" rx="0.5" fill={accent} opacity="0.85" />
        </>
      )}
      {styleKey === 'index' && (
        <>
          <rect x="2.5" y="3" width="23" height="28" rx="2" fill="none" stroke={muted} strokeWidth="1" opacity="0.7" />
          <rect x="4.5" y="6" width="12" height="2.6" rx="1" fill={accent} />
          <rect x="4.5" y="10" width="19" height="1.6" rx="0.8" fill={muted} opacity="0.45" />
          <line x1="4.5" y1="14" x2="23.5" y2="14" stroke={accent} strokeWidth="0.9" />
          <text x="5" y="18.5" fontSize="2.6" fontWeight="900" fill={accent}>01</text>
          <rect x="9" y="17" width="10" height="1.6" rx="0.8" fill={muted} opacity="0.8" />
          <text x="5" y="22.5" fontSize="2.6" fontWeight="900" fill={accent}>02</text>
          <rect x="9" y="21" width="12" height="1.6" rx="0.8" fill={muted} opacity="0.8" />
          <text x="5" y="26.5" fontSize="2.6" fontWeight="900" fill={accent}>03</text>
          <rect x="9" y="25" width="8" height="1.6" rx="0.8" fill={muted} opacity="0.8" />
        </>
      )}
      {styleKey === 'frame' && (
        <>
          <rect x="2.5" y="3" width="23" height="28" fill="none" stroke={accent} strokeWidth="1.3" />
          <rect x="4.5" y="5" width="19" height="24" fill="none" stroke={muted} strokeWidth="0.6" opacity="0.7" />
          <path d="M2.5 8 L2.5 3 L7.5 3" fill="none" stroke={accent} strokeWidth="1.4" />
          <path d="M25.5 8 L25.5 3 L20.5 3" fill="none" stroke={accent} strokeWidth="1.4" />
          <path d="M2.5 26 L2.5 31 L7.5 31" fill="none" stroke={accent} strokeWidth="1.4" />
          <path d="M25.5 26 L25.5 31 L20.5 31" fill="none" stroke={accent} strokeWidth="1.4" />
          <rect x="7" y="11" width="14" height="2.6" rx="1" fill={muted} opacity="0.85" />
          <rect x="9" y="15.5" width="10" height="1.8" rx="0.9" fill={muted} opacity="0.5" />
          <circle cx="14" cy="22" r="3.4" fill="none" stroke={accent} strokeWidth="1" opacity="0.8" />
        </>
      )}
      {styleKey === 'quote-card' && (
        <>
          <rect x="2.5" y="3" width="23" height="28" rx="2" fill="none" stroke={muted} strokeWidth="0.9" opacity="0.6" />
          <text x="5" y="12" fontSize="9" fontWeight="900" fontFamily="Georgia, serif" fill={accent} opacity="0.55">“</text>
          <rect x="6.5" y="13.5" width="15" height="2.4" rx="1" fill={muted} opacity="0.85" />
          <rect x="6.5" y="17.5" width="12" height="1.8" rx="0.9" fill={muted} opacity="0.5" />
          <line x1="6.5" y1="22" x2="21.5" y2="22" stroke={muted} strokeWidth="0.6" opacity="0.5" />
          <rect x="6.5" y="24.5" width="4" height="2" rx="0.6" fill={accent} opacity="0.7" />
          <rect x="12" y="24.5" width="4" height="2" rx="0.6" fill={muted} opacity="0.5" />
          <rect x="17.5" y="24.5" width="4" height="2" rx="0.6" fill={muted} opacity="0.5" />
        </>
      )}
      {styleKey === 'masthead' && (
        <>
          <rect x="1" y="1" width="26" height="10" rx="2" fill={muted} opacity="0.88" />
          <rect x="4" y="4.5" width="16" height="2.8" rx="1" fill="#ffffff" />
          <rect x="4" y="14" width="19" height="3" rx="1" fill={accent} opacity="0.85" />
          <rect x="4" y="19" width="20" height="11" rx="2" fill={accent} opacity="0.2" stroke={accent} strokeWidth="0.9" />
        </>
      )}
      {styleKey === 'monograph' && (
        <>
          <rect x="2.5" y="3" width="23" height="28" rx="2" fill="none" stroke={muted} strokeWidth="1" opacity="0.6" />
          <rect x="7" y="7" width="14" height="2" rx="1" fill={accent} />
          <rect x="5.5" y="11" width="17" height="3" rx="1" fill={muted} opacity="0.85" />
          <rect x="6" y="18" width="16" height="10" rx="1.5" fill={accent} opacity="0.22" stroke={accent} strokeWidth="0.9" />
        </>
      )}
      {styleKey === 'blueprint' && (
        <>
          <line x1="2" y1="8" x2="26" y2="8" stroke={accent} strokeWidth="0.6" opacity="0.35" />
          <line x1="14" y1="2" x2="14" y2="32" stroke={accent} strokeWidth="0.6" opacity="0.35" />
          <rect x="4" y="5.5" width="15" height="3" rx="1" fill={muted} opacity="0.85" />
          <rect x="4" y="12" width="20" height="16" rx="1.5" fill="none" stroke={accent} strokeWidth="1.2" strokeDasharray="2 1.2" />
        </>
      )}
    </svg>
  );
}

export function CoverLayoutPicker({
  value,
  keywordSlug,
  onChange,
  compact = false,
  label,
}: CoverLayoutPickerProps) {
  const keywordName = useMemo(() => getKeywordSpec(keywordSlug).name, [keywordSlug]);
  const [hintKey, setHintKey] = useState<CoverStyleKey | null>(null);

  const { coreStyles, signatureStyles } = useMemo(() => {
    const core = COVER_STYLES.filter((s) => CORE_COVER_STYLE_KEYS.has(s.key));
    const sig = COVER_STYLES.filter((s) => SIGNATURE_COVER_STYLE_KEYS.has(s.key));
    return { coreStyles: core, signatureStyles: sig };
  }, []);

  return (
    <div className="space-y-3">
      {label && (
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
          {label}
        </div>
      )}

      {/* Group 1: Core Universal Cover Layouts */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            <LayoutTemplate className="w-3 h-3 text-slate-400" />
            Core Cover Layouts ({coreStyles.length})
          </span>
          <span className="text-[10px] font-medium text-slate-400 dark:text-zinc-500">
            Structural compositions
          </span>
        </div>

        <div
          className={
            compact
              ? 'grid grid-cols-2 sm:grid-cols-3 gap-1.5'
              : 'grid grid-cols-2 sm:grid-cols-3 gap-2'
          }
        >
          {coreStyles.map((cs) => {
            const active = value === cs.key;
            return (
              <button
                key={cs.key}
                type="button"
                onClick={() => onChange(cs.key)}
                onMouseEnter={() => setHintKey(cs.key)}
                onFocus={() => setHintKey(cs.key)}
                className={`group flex items-center gap-2 text-left rounded-xl border transition-all ${
                  compact ? 'px-2 py-1.5' : 'px-2.5 py-2'
                } ${
                  active
                    ? 'border-rose-500 bg-rose-50 text-rose-700 shadow-sm dark:bg-pink-500/15 dark:text-pink-300 dark:border-pink-400/60'
                    : 'border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-950 text-slate-700 dark:text-zinc-300 hover:border-stone-300 dark:hover:border-white/25 hover:bg-stone-50 dark:hover:bg-zinc-900'
                }`}
              >
                <CoverMiniWireframe styleKey={cs.key} active={active} />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold truncate leading-tight">
                    {cs.name}
                  </div>
                  {!compact && (
                    <div className="text-[10px] opacity-70 truncate mt-0.5 leading-tight">
                      {STYLE_HINTS[cs.key] || 'Layout'}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Group 2: Keyword Signature Editions */}
      <div className="pt-2.5 border-t border-stone-200/80 dark:border-white/10 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-pink-400">
            <Sparkles className="w-3 h-3" />
            {keywordName} Signature Editions ({signatureStyles.length})
          </span>
          <span className="text-[10px] font-medium text-slate-400 dark:text-zinc-500">
            Keyword-custom editions
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
          {signatureStyles.map((cs) => {
            const edition = getKeywordCoverEdition(keywordSlug, cs.key);
            const edName = edition?.name || cs.name;
            const active = value === cs.key;
            return (
              <button
                key={cs.key}
                type="button"
                onClick={() => onChange(cs.key)}
                onMouseEnter={() => setHintKey(cs.key)}
                onFocus={() => setHintKey(cs.key)}
                className={`group flex items-center gap-2 text-left rounded-xl border transition-all ${
                  compact ? 'px-2.5 py-1.5' : 'px-2.5 py-2'
                } ${
                  active
                    ? 'border-rose-500 bg-rose-50 text-rose-700 shadow-sm dark:bg-pink-500/15 dark:text-pink-300 dark:border-pink-400/60'
                    : 'border-stone-200 dark:border-white/10 bg-stone-50/70 dark:bg-zinc-950 text-slate-700 dark:text-zinc-300 hover:border-rose-300/70 dark:hover:border-pink-500/40 hover:bg-white dark:hover:bg-zinc-900'
                }`}
              >
                <CoverMiniWireframe styleKey={cs.key} active={active} />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold truncate leading-tight">
                    {edName}
                  </div>
                  <div className="text-[9.5px] font-semibold uppercase tracking-wide opacity-70 truncate mt-0.5 leading-tight">
                    {edition?.badge || cs.name}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {(() => {
        const activeKey = hintKey || value;
        const activeStyle = [...coreStyles, ...signatureStyles].find((st) => st.key === activeKey);
        const edition = activeStyle ? getKeywordCoverEdition(keywordSlug, activeStyle.key) : null;
        return (
          <div className="min-h-[34px] rounded-xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200/80 dark:border-white/10 px-3 py-2 text-[11px] leading-snug text-slate-600 dark:text-zinc-400">
            <span className="font-bold text-slate-800 dark:text-zinc-200">
              {edition?.name || activeStyle?.name || 'Cover layout'}
            </span>
            {' · '}
            {edition?.description || activeStyle?.description || 'Pick a cover layout to see what it is designed for.'}
          </div>
        );
      })()}
    </div>
  );
}
