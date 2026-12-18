'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Instagram,
  LayoutDashboard,
  LayoutGrid,
  Layers,
  Sparkles,
  Palette,
  Image as ImageIcon,
  PlusCircle,
  History,
  Settings,
  Sun,
  Moon,
} from 'lucide-react';
import { fetchStatus } from '../lib/api-client';
import { SystemStatus } from '../types';

export const Navigation: React.FC = () => {
  const pathname = usePathname();
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem('content-studio-theme');
    const useDark = saved === 'dark';
    document.documentElement.classList.toggle('dark', useDark);
    setIsDark(useDark);
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    document.documentElement.classList.toggle('dark', nextDark);
    window.localStorage.setItem('content-studio-theme', nextDark ? 'dark' : 'light');
    setIsDark(nextDark);
  };

  useEffect(() => {
    fetchStatus()
      .then(setStatus)
      .catch(() => {});
  }, [pathname]);

  const navLinks = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/gallery', label: 'Gallery', icon: LayoutGrid },
    { href: '/templates', label: 'Templates', icon: Layers },
    { href: '/themes', label: 'Themes', icon: Palette },
    { href: '/covers', label: 'Covers', icon: ImageIcon },
    { href: '/posts', label: 'Posts', icon: History },
    { href: '/create', label: 'Upload', icon: PlusCircle },
    { href: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-40 glass-panel border-b border-stone-200/90 dark:border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-500 via-rose-500 to-indigo-600 p-[2px] shadow-sm transition-transform duration-300 group-hover:scale-105">
            <div className="w-full h-full bg-white dark:bg-zinc-950 rounded-[10px] flex items-center justify-center">
              <Instagram className="w-5 h-5 text-rose-600 dark:text-pink-400" />
            </div>
          </div>
          <div>
            <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white">
              Content Studio
            </span>
            <div className="text-[10px] uppercase font-bold tracking-wider text-orange-600 dark:text-pink-400">
              4:5 Editorial Publisher
            </div>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden xl:flex items-center gap-0.5 bg-stone-100/90 dark:bg-zinc-900/70 p-1 rounded-xl border border-stone-200/80 dark:border-white/5 shrink-0">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive =
              pathname === link.href ||
              (link.href !== '/' && pathname.startsWith(`${link.href}/`));
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm border border-stone-200/80 dark:border-white/10'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 hover:bg-white/60 dark:hover:bg-white/5'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-rose-600 dark:text-pink-400' : 'text-slate-400 dark:text-zinc-500'}`} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Status, Theme Switcher & CTA */}
        <div className="flex items-center gap-2.5">
          {status && (
            <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border bg-white dark:bg-zinc-900/80 border-stone-200 dark:border-white/10 text-slate-700 dark:text-zinc-300 shadow-sm shrink-0">
              <span
                className={`w-2 h-2 rounded-full ${
                  status.instagramConnected
                    ? 'bg-emerald-500'
                    : status.supabaseConnected
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
                }`}
              />
              <span>
                {status.instagramConnected ? `@${status.instagramUsername || 'IG Connected'}` : 'Supabase Active'}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="p-2 rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white hover:bg-stone-50 dark:hover:bg-zinc-800 transition-colors shadow-sm"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          <Link
            href="/studio"
            className="flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 dark:bg-gradient-to-r dark:from-pink-500 dark:to-purple-600 shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98] shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span className="hidden sm:inline">Open Studio</span>
          </Link>
        </div>
      </div>

      {/* Compact Mobile & Tablet Scrollable Navigation */}
      <nav className="xl:hidden no-scrollbar border-t border-stone-200/70 dark:border-white/5 px-2 py-1.5 flex items-center gap-1 overflow-x-auto bg-white/85 dark:bg-zinc-950/75">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const isActive =
            pathname === link.href ||
            (link.href !== '/' && pathname.startsWith(`${link.href}/`));
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive ? 'page' : undefined}
              className={`flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-rose-50 dark:bg-pink-500/15 text-rose-700 dark:text-pink-300'
                  : 'text-slate-600 dark:text-zinc-400'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
};
