'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Send, Trash2, X, Info } from 'lucide-react';

export type ConfirmTone = 'danger' | 'primary' | 'warning' | 'info';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmTone;
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error('useConfirm must be used within ConfirmModalProvider');
  }
  return ctx;
}

export const ConfirmModalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mounted, setMounted] = useState(false);
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const closeWith = useCallback((result: boolean) => {
    setOptions(null);
    const resolve = resolverRef.current;
    resolverRef.current = null;
    resolve?.(result);
  }, []);

  const confirm = useCallback<ConfirmFn>((opts) => {
    return new Promise<boolean>((resolve) => {
      resolverRef.current?.(false);
      resolverRef.current = resolve;
      setOptions(opts);
    });
  }, []);

  useEffect(() => {
    if (!options) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeWith(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [options, closeWith]);

  const tone: ConfirmTone = options?.tone || 'primary';

  const toneStyles: Record<
    ConfirmTone,
    { iconBg: string; iconColor: string; btnClass: string; Icon: React.ElementType }
  > = {
    danger: {
      iconBg: 'bg-rose-100 dark:bg-rose-500/15',
      iconColor: 'text-rose-600 dark:text-rose-400',
      btnClass:
        'bg-rose-600 hover:bg-rose-700 text-white shadow-sm shadow-rose-600/20 focus-visible:ring-rose-500',
      Icon: Trash2,
    },
    primary: {
      iconBg: 'bg-gradient-to-br from-rose-100 to-orange-100 dark:from-pink-500/20 dark:to-rose-500/15',
      iconColor: 'text-rose-600 dark:text-pink-400',
      btnClass:
        'bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white shadow-sm shadow-rose-600/25 focus-visible:ring-rose-500',
      Icon: Send,
    },
    warning: {
      iconBg: 'bg-amber-100 dark:bg-amber-500/15',
      iconColor: 'text-amber-600 dark:text-amber-400',
      btnClass:
        'bg-amber-600 hover:bg-amber-700 text-white shadow-sm shadow-amber-600/20 focus-visible:ring-amber-500',
      Icon: AlertTriangle,
    },
    info: {
      iconBg: 'bg-indigo-100 dark:bg-indigo-500/15',
      iconColor: 'text-indigo-600 dark:text-indigo-400',
      btnClass:
        'bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white focus-visible:ring-indigo-500',
      Icon: Info,
    },
  };

  const active = toneStyles[tone];
  const Icon = active.Icon;

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {mounted &&
        options &&
        createPortal(
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
            aria-describedby="confirm-modal-desc"
            onClick={() => closeWith(false)}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/60 dark:bg-black/75 backdrop-blur-sm animate-in fade-in duration-150"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 p-6 shadow-2xl space-y-5"
            >
              <button
                type="button"
                onClick={() => closeWith(false)}
                aria-label="Close confirmation dialog"
                className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-stone-100 dark:hover:text-zinc-200 dark:hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-start gap-4 pr-6">
                <div
                  className={`w-11 h-11 rounded-2xl shrink-0 flex items-center justify-center ${active.iconBg} ${active.iconColor}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-1.5 min-w-0">
                  <h3
                    id="confirm-modal-title"
                    className="text-base font-extrabold text-slate-900 dark:text-white leading-snug"
                  >
                    {options.title}
                  </h3>
                  <p
                    id="confirm-modal-desc"
                    className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed"
                  >
                    {options.message}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-stone-100 dark:border-white/5">
                <button
                  type="button"
                  onClick={() => closeWith(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 dark:text-zinc-300 bg-stone-100 hover:bg-stone-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 transition-colors"
                >
                  {options.cancelLabel || 'Cancel'}
                </button>
                <button
                  type="button"
                  autoFocus
                  onClick={() => closeWith(true)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900 ${active.btnClass}`}
                >
                  {options.confirmLabel || 'Confirm'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </ConfirmContext.Provider>
  );
};
