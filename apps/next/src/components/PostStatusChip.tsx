import React from 'react';
import { PostStatus } from '../types';
import { Clock, Loader2, CheckCircle2, AlertCircle, Send, Sparkles } from 'lucide-react';

interface Props {
  status: PostStatus;
  size?: 'sm' | 'md';
}

export const PostStatusChip: React.FC<Props> = ({ status, size = 'sm' }) => {
  const configs: Record<
    PostStatus,
    { label: string; icon: any; bg: string; text: string; border: string; animate?: boolean }
  > = {
    DRAFT: {
      label: 'Draft',
      icon: Clock,
      bg: 'bg-slate-100/95 dark:bg-zinc-800/80',
      text: 'text-slate-700 dark:text-zinc-200',
      border: 'border-slate-300/80 dark:border-zinc-700/60',
    },
    PROCESSING: {
      label: 'Processing',
      icon: Loader2,
      bg: 'bg-amber-50 dark:bg-amber-950/60',
      text: 'text-amber-800 dark:text-amber-300',
      border: 'border-amber-300 dark:border-amber-700/50',
      animate: true,
    },
    PROCESSED: {
      label: 'Processed',
      icon: Sparkles,
      bg: 'bg-indigo-50 dark:bg-indigo-950/60',
      text: 'text-indigo-700 dark:text-indigo-300',
      border: 'border-indigo-200 dark:border-indigo-700/50',
    },
    PUBLISHING: {
      label: 'Publishing',
      icon: Send,
      bg: 'bg-rose-50 dark:bg-pink-950/60',
      text: 'text-rose-700 dark:text-pink-300',
      border: 'border-rose-200 dark:border-pink-700/50',
      animate: true,
    },
    PUBLISHED: {
      label: 'Published',
      icon: CheckCircle2,
      bg: 'bg-emerald-50 dark:bg-emerald-950/60',
      text: 'text-emerald-800 dark:text-emerald-300',
      border: 'border-emerald-300 dark:border-emerald-700/50',
    },
    FAILED: {
      label: 'Failed',
      icon: AlertCircle,
      bg: 'bg-rose-50 dark:bg-rose-950/60',
      text: 'text-rose-700 dark:text-rose-300',
      border: 'border-rose-300 dark:border-rose-700/50',
    },
  };

  const config = configs[status] || configs.DRAFT;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold rounded-full border shadow-sm backdrop-blur-sm ${config.bg} ${config.text} ${config.border} ${
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm'
      }`}
    >
      <Icon className={`w-3.5 h-3.5 ${config.animate ? 'animate-spin' : ''}`} />
      <span>{config.label}</span>
    </span>
  );
};
