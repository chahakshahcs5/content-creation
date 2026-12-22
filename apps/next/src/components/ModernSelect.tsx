'use client';

import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Search, X } from 'lucide-react';

export interface ModernSelectOption {
  value: string;
  label: string;
  description?: string;
  badge?: string;
  dotColor?: string;
  group?: string;
  icon?: React.ReactNode;
}

interface ModernSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: ModernSelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  prefix?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  className?: string;
  buttonClassName?: string;
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  align?: 'left' | 'right';
}

export const ModernSelect: React.FC<ModernSelectProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Select option...',
  ariaLabel,
  prefix,
  searchable,
  searchPlaceholder = 'Search options...',
  className = '',
  buttonClassName = '',
  size = 'md',
  fullWidth = false,
  align = 'left',
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const listId = useId();

  const shouldSearch = searchable ?? options.length >= 8;

  const selectedOption = useMemo(
    () => options.find((o) => o.value === value) || null,
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => {
      const hay = `${o.label} ${o.description || ''} ${o.badge || ''} ${o.group || ''} ${o.value}`.toLowerCase();
      return hay.includes(q);
    });
  }, [options, query]);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const minW = Math.max(rect.width, shouldSearch ? 260 : 196);
    const maxW = Math.min(vw - 16, Math.max(minW, 340));

    let left = align === 'right' ? rect.right - minW : rect.left;
    if (left + maxW > vw - 8) left = Math.max(8, vw - maxW - 8);
    if (left < 8) left = 8;

    const spaceBelow = vh - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUp = spaceBelow < 230 && spaceAbove > spaceBelow;

    setMenuStyle({
      position: 'fixed',
      left,
      width: Math.min(maxW, Math.max(rect.width, shouldSearch ? 290 : 210)),
      top: openUp ? undefined : rect.bottom + 6,
      bottom: openUp ? vh - rect.top + 6 : undefined,
      zIndex: 90,
    });
  }, [align, shouldSearch]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };
    const handleReposition = () => updatePosition();
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (open) {
      setQuery('');
      const activeIdx = options.findIndex((o) => o.value === value);
      setHighlightedIdx(activeIdx >= 0 ? activeIdx : 0);
      if (shouldSearch) {
        setTimeout(() => searchInputRef.current?.focus(), 10);
      }
    }
  }, [open, options, value, shouldSearch]);

  const handleSelect = (val: string) => {
    onChange(val);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIdx((p) => (filteredOptions.length ? (p + 1) % filteredOptions.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIdx((p) =>
        filteredOptions.length ? (p - 1 + filteredOptions.length) % filteredOptions.length : 0
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredOptions[highlightedIdx];
      if (target) handleSelect(target.value);
    }
  };

  const padCls = size === 'sm' ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-xs';

  return (
    <div
      className={`relative ${fullWidth ? 'w-full' : 'w-full sm:w-auto'} max-w-full ${className}`}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel || prefix || placeholder}
        onClick={() => setOpen((o) => !o)}
        className={`group flex items-center justify-between gap-2 ${
          fullWidth ? 'w-full' : 'w-full sm:w-auto min-w-[140px]'
        } max-w-full ${padCls} rounded-xl border font-semibold transition-all text-left cursor-pointer select-none ${
          open
            ? 'border-rose-500 ring-2 ring-rose-500/20 bg-white dark:bg-zinc-950 text-slate-900 dark:text-white shadow-sm'
            : 'border-stone-200/90 dark:border-white/10 bg-white dark:bg-zinc-950 text-slate-800 dark:text-zinc-200 hover:border-slate-300 dark:hover:border-white/25 hover:bg-stone-50/60 dark:hover:bg-zinc-900'
        } ${buttonClassName}`}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1">
          {selectedOption?.icon && (
            <span className="shrink-0 flex items-center">{selectedOption.icon}</span>
          )}
          {selectedOption?.dotColor && (
            <span
              className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
              style={{ backgroundColor: selectedOption.dotColor }}
            />
          )}
          {prefix && (
            <span className="text-[11px] font-medium text-slate-400 dark:text-zinc-500 shrink-0">
              {prefix}
            </span>
          )}
          <span className="truncate">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-zinc-500 transition-transform duration-200 ${
            open ? 'rotate-180 text-rose-500' : 'group-hover:text-slate-600'
          }`}
        />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            id={listId}
            role="listbox"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
            style={menuStyle}
            className="rounded-2xl border border-stone-200/95 dark:border-white/15 bg-white/98 dark:bg-zinc-900/98 backdrop-blur-xl shadow-2xl overflow-hidden flex flex-col"
          >
            {shouldSearch && (
              <div className="p-2 border-b border-stone-100 dark:border-white/10 bg-stone-50/70 dark:bg-zinc-950/60">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setHighlightedIdx(0);
                    }}
                    placeholder={searchPlaceholder}
                    className="w-full pl-8 pr-7 py-1.5 rounded-lg text-xs bg-white dark:bg-zinc-900 border border-stone-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-rose-400"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        searchInputRef.current?.focus();
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label="Clear filter"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="max-h-64 overflow-y-auto p-1.5 space-y-0.5">
              {filteredOptions.length === 0 ? (
                <div className="py-5 text-center text-xs text-slate-400 dark:text-zinc-500">
                  No matching options
                </div>
              ) : (
                filteredOptions.map((opt, idx) => {
                  const selected = opt.value === value;
                  const highlighted = idx === highlightedIdx;
                  const showGroup =
                    !!opt.group && (idx === 0 || filteredOptions[idx - 1].group !== opt.group);
                  return (
                    <React.Fragment key={opt.value}>
                      {showGroup && (
                        <div className="px-2.5 pt-2 pb-1 text-[9.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                          {opt.group}
                        </div>
                      )}
                      <button
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onMouseEnter={() => setHighlightedIdx(idx)}
                        onClick={() => handleSelect(opt.value)}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left text-xs transition-colors ${
                          selected
                            ? 'bg-rose-50 text-rose-800 dark:bg-pink-500/20 dark:text-pink-200 font-bold'
                            : highlighted
                            ? 'bg-stone-100 dark:bg-zinc-800/80 text-slate-900 dark:text-white font-semibold'
                            : 'text-slate-700 dark:text-zinc-300 font-medium hover:bg-stone-100 dark:hover:bg-zinc-800/70'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          {opt.icon && (
                            <span className="shrink-0 flex items-center">{opt.icon}</span>
                          )}
                          {opt.dotColor && (
                            <span
                              className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: opt.dotColor }}
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="truncate leading-tight">{opt.label}</div>
                            {opt.description && (
                              <div className="text-[10px] font-normal text-slate-400 dark:text-zinc-500 truncate mt-0.5">
                                {opt.description}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {opt.badge && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-stone-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400">
                              {opt.badge}
                            </span>
                          )}
                          {selected && <Check className="w-3.5 h-3.5 text-rose-600 dark:text-pink-400" />}
                        </div>
                      </button>
                    </React.Fragment>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
