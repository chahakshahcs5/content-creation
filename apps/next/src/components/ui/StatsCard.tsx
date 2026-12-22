import React from 'react';
import Link from 'next/link';
import { LucideIcon } from 'lucide-react';

interface Props {
  title: string;
  value: number | string;
  icon: LucideIcon;
  color: 'pink' | 'purple' | 'emerald' | 'amber' | 'blue';
  subtitle?: string;
  href?: string;
}

export const StatsCard: React.FC<Props> = ({ title, value, icon: Icon, color, subtitle, href }) => {
  const colorMap = {
    pink: {
      accent: 'bg-rose-500',
      border: 'border-stone-200/90 hover:border-rose-300 dark:border-pink-500/20 dark:hover:border-pink-500/40',
      iconBg: 'bg-rose-50 text-rose-600 dark:bg-pink-500/20 dark:text-pink-400',
    },
    purple: {
      accent: 'bg-indigo-500',
      border: 'border-stone-200/90 hover:border-indigo-300 dark:border-purple-500/20 dark:hover:border-purple-500/40',
      iconBg: 'bg-indigo-50 text-indigo-600 dark:bg-purple-500/20 dark:text-purple-400',
    },
    emerald: {
      accent: 'bg-emerald-600',
      border: 'border-stone-200/90 hover:border-emerald-300 dark:border-emerald-500/20 dark:hover:border-emerald-500/40',
      iconBg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
    },
    amber: {
      accent: 'bg-orange-500',
      border: 'border-stone-200/90 hover:border-orange-300 dark:border-amber-500/20 dark:hover:border-amber-500/40',
      iconBg: 'bg-orange-50 text-orange-600 dark:bg-amber-500/20 dark:text-amber-400',
    },
    blue: {
      accent: 'bg-sky-600',
      border: 'border-stone-200/90 hover:border-sky-300 dark:border-blue-500/20 dark:hover:border-blue-500/40',
      iconBg: 'bg-sky-50 text-sky-700 dark:bg-blue-500/20 dark:text-blue-400',
    },
  };

  const scheme = colorMap[color];

  const card = (
    <div
      className={`glass-card relative overflow-hidden p-5 rounded-2xl border ${scheme.border} h-full flex items-center justify-between gap-3`}
    >
      <div className={`absolute top-0 left-0 right-0 h-1 ${scheme.accent} opacity-80`} />
      <div>
        <p className="text-[11px] font-bold tracking-wider uppercase text-slate-500 dark:text-zinc-400">{title}</p>
        <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1.5 tracking-tight">{value}</p>
        {subtitle && <p className="text-xs text-slate-500 dark:text-zinc-500 mt-1">{subtitle}</p>}
      </div>
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${scheme.iconBg}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block focus:outline-none">
        {card}
      </Link>
    );
  }

  return card;
};
