import React from 'react';
import { PostStatus } from '../types';
import { Clock, Loader2, CheckCircle2, AlertCircle, Send, Sparkles } from 'lucide-react';

interface Props {
  status: PostStatus;
  size?: 'sm' | 'md';
}

export const PostStatusChip: React.FC<Props> = ({ status, size = 'sm' }) => {
  const configs: Record<PostStatus, { label: string; icon: any; bg: string; text: string; border: string; animate?: boolean }> = {
    DRAFT: {
      label: 'Draft',
      icon: Clock,
      bg: 'bg-zinc-800/60',
      text: 'text-zinc-300',
      border: 'border-zinc-700/50',
    },
    PROCESSING: {
      label: 'Processing',
      icon: Loader2,
      bg: 'bg-amber-950/40',
      text: 'text-amber-400',
      border: 'border-amber-700/40',
      animate: true,
    },
    PROCESSED: {
      label: 'Processed',
      icon: Sparkles,
      bg: 'bg-indigo-950/40',
      text: 'text-indigo-400',
      border: 'border-indigo-700/40',
    },
    PUBLISHING: {
      label: 'Publishing',
      icon: Send,
      bg: 'bg-pink-950/40',
      text: 'text-pink-400',
      border: 'border-pink-700/40',
      animate: true,
    },
    PUBLISHED: {
      label: 'Published',
      icon: CheckCircle2,
      bg: 'bg-emerald-950/40',
      text: 'text-emerald-400',
      border: 'border-emerald-700/40',
    },
    FAILED: {
      label: 'Failed',
      icon: AlertCircle,
      bg: 'bg-rose-950/40',
      text: 'text-rose-400',
      border: 'border-rose-700/40',
    },
  };

  const config = configs[status] || configs.DRAFT;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${config.bg} ${config.text} ${config.border} ${
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm'
      }`}
    >
      <Icon className={`w-3.5 h-3.5 ${config.animate ? 'animate-spin' : ''}`} />
      <span>{config.label}</span>
    </span>
  );
};
