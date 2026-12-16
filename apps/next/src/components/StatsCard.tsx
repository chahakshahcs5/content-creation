import React from 'react';
import { LucideIcon } from 'lucide-react';

interface Props {
  title: string;
  value: number | string;
  icon: LucideIcon;
  color: 'pink' | 'purple' | 'emerald' | 'amber' | 'blue';
  subtitle?: string;
}

export const StatsCard: React.FC<Props> = ({ title, value, icon: Icon, color, subtitle }) => {
  const colorMap = {
    pink: {
      border: 'border-pink-500/20 hover:border-pink-500/40',
      bg: 'from-pink-500/10 to-transparent',
      iconBg: 'bg-pink-500/20 text-pink-400',
      glow: 'group-hover:shadow-pink-500/10',
    },
    purple: {
      border: 'border-purple-500/20 hover:border-purple-500/40',
      bg: 'from-purple-500/10 to-transparent',
      iconBg: 'bg-purple-500/20 text-purple-400',
      glow: 'group-hover:shadow-purple-500/10',
    },
    emerald: {
      border: 'border-emerald-500/20 hover:border-emerald-500/40',
      bg: 'from-emerald-500/10 to-transparent',
      iconBg: 'bg-emerald-500/20 text-emerald-400',
      glow: 'group-hover:shadow-emerald-500/10',
    },
    amber: {
      border: 'border-amber-500/20 hover:border-amber-500/40',
      bg: 'from-amber-500/10 to-transparent',
      iconBg: 'bg-amber-500/20 text-amber-400',
      glow: 'group-hover:shadow-amber-500/10',
    },
    blue: {
      border: 'border-blue-500/20 hover:border-blue-500/40',
      bg: 'from-blue-500/10 to-transparent',
      iconBg: 'bg-blue-500/20 text-blue-400',
      glow: 'group-hover:shadow-blue-500/10',
    },
  };

  const scheme = colorMap[color];

  return (
    <div
      className={`glass-card group p-5 rounded-2xl border ${scheme.border} bg-gradient-to-b ${scheme.bg} shadow-lg transition-all duration-300`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider uppercase text-zinc-400">{title}</p>
          <p className="text-3xl font-extrabold text-white mt-1.5 tracking-tight">{value}</p>
          {subtitle && <p className="text-xs text-zinc-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${scheme.iconBg}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};
