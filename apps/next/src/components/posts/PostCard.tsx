'use client';

import React from 'react';
import { Post } from '@/types';
import { PostStatusChip } from '@/components/posts/PostStatusChip';
import { Instagram, Layers, Calendar, ExternalLink, RefreshCw, Send, Trash2, Loader2, Eye, BookOpen } from 'lucide-react';

interface Props {
  post: Post;
  onView: (post: Post) => void;
  onPublish?: (id: string) => void;
  onRetry?: (id: string) => void;
  onDelete?: (id: string) => void;
  busyId?: string | null;
  variant?: 'grid' | 'list';
}

export const PostCard: React.FC<Props> = ({
  post,
  onView,
  onPublish,
  onRetry,
  onDelete,
  busyId,
  variant = 'grid',
}) => {
  const orderedMedia = [...(post.media || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const firstMedia = orderedMedia[0];
  const rawOriginal = firstMedia?.original_url;
  const isRenderableOriginal = rawOriginal && !/\.(pptx|pdf)$/i.test(rawOriginal);
  const previewImg = firstMedia?.processed_url || (isRenderableOriginal ? rawOriginal : null);
  const isCarousel = post.type === 'CAROUSEL' || orderedMedia.length > 1;
  const isBusy = busyId === post.id;
  const isOutOfSync =
    post.status === 'PUBLISHED' &&
    post.synced_version !== undefined &&
    post.synced_version < (post.version ?? 1);

  const formattedDate = new Date(post.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (variant === 'list') {
    return (
      <div className="glass-card rounded-2xl p-2.5 sm:p-3.5 flex items-stretch gap-3 group">
        <div
          onClick={() => onView(post)}
          className="relative w-20 sm:w-24 aspect-[4/5] shrink-0 rounded-xl bg-stone-100 dark:bg-zinc-950 overflow-hidden cursor-pointer border border-stone-200/70 dark:border-white/5"
        >
          {previewImg ? (
            <img
              src={previewImg}
              alt={post.alt_text || post.caption || 'Post slide preview'}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400 dark:text-zinc-500">
              <Layers className="w-5 h-5 opacity-60" />
            </div>
          )}
          {isCarousel && (
            <span className="absolute bottom-1 right-1 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-slate-900/80 text-white">
              <Layers className="w-2.5 h-2.5 text-orange-300" />
              {orderedMedia.length}
            </span>
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                <PostStatusChip status={post.status} />
                {isOutOfSync && (
                  <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                    Unsynced
                  </span>
                )}
              </div>
              <span className="text-[11px] text-slate-500 dark:text-zinc-400">{formattedDate}</span>
            </div>

            <p
              onClick={() => onView(post)}
              className="text-sm text-slate-800 dark:text-zinc-200 line-clamp-2 cursor-pointer font-semibold leading-snug"
            >
              {post.caption || <span className="italic text-slate-400 dark:text-zinc-500">No caption provided</span>}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-zinc-400">
              {post.source_items && post.source_items.length > 0 && (
                <span className="inline-flex items-center gap-1 text-indigo-700 dark:text-indigo-300 font-medium">
                  <BookOpen className="w-3 h-3" />
                  {post.source_items.length}
                </span>
              )}
              {post.instagram_url && (
                <a
                  href={post.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold hover:underline"
                >
                  <Instagram className="w-3 h-3" />
                  <span>IG</span>
                </a>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onView(post)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-zinc-300 px-2.5 py-1.5 rounded-lg bg-stone-100 dark:bg-white/5"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Open</span>
              </button>
              {(post.status === 'DRAFT' || post.status === 'PROCESSED') && onPublish && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onPublish(post.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-white bg-slate-900 dark:bg-pink-600 disabled:opacity-60"
                >
                  {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>Publish</span>
                </button>
              )}
              {post.status === 'FAILED' && onRetry && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onRetry(post.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-300 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isBusy ? 'animate-spin' : ''}`} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between group">
      {/* 4:5 Portrait Media Preview */}
      <div
        onClick={() => onView(post)}
        className="relative aspect-[4/5] w-full bg-stone-100 dark:bg-zinc-950 overflow-hidden cursor-pointer border-b border-stone-200/70 dark:border-white/5"
      >
        {previewImg ? (
          <img
            src={previewImg}
            alt={post.alt_text || post.caption || 'Post slide preview'}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-400 dark:text-zinc-500 p-6 text-center">
            <Layers className="w-8 h-8 opacity-60" />
            <span className="text-xs font-medium">Preview available after processing</span>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute top-2 left-2 right-2 sm:top-3 sm:left-3 sm:right-3 flex items-center justify-between gap-1 pointer-events-none">
          <PostStatusChip status={post.status} size="sm" />

          {isCarousel && (
            <span className="inline-flex items-center gap-0.5 sm:gap-1 px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold bg-slate-900/80 text-white backdrop-blur-md shadow-sm border border-white/15 shrink-0">
              <Layers className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-orange-300" />
              <span>{orderedMedia.length}</span>
              <span className="hidden sm:inline">slides</span>
            </span>
          )}
        </div>

        {/* Hover Preview Cue */}
        <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/10 transition-colors pointer-events-none" />

        {/* Instagram Published Badge */}
        {post.instagram_url && (
          <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3">
            <a
              href={post.instagram_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold bg-emerald-600/95 hover:bg-emerald-700 text-white shadow-md backdrop-blur-md hover:scale-105 transition-transform"
            >
              <Instagram className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>Live on IG</span>
              <ExternalLink className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
            </a>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between space-y-2.5 sm:space-y-3">
        <div>
          <div className="flex items-center justify-between text-[11px] sm:text-xs text-slate-500 dark:text-zinc-400 mb-1">
            <span className="inline-flex items-center gap-1 font-medium truncate">
              <Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span className="truncate">{formattedDate}</span>
            </span>
            <span className="hidden sm:inline text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-zinc-500">
              {post.type === 'CAROUSEL' ? 'Carousel' : 'Single'}
            </span>
          </div>

          <p
            onClick={() => onView(post)}
            className="text-xs sm:text-sm text-slate-800 dark:text-zinc-200 line-clamp-2 cursor-pointer hover:text-rose-600 dark:hover:text-pink-300 transition-colors font-semibold leading-snug"
          >
            {post.caption || <span className="italic text-slate-400 dark:text-zinc-500">No caption provided</span>}
          </p>

          {post.hashtags && post.hashtags.length > 0 && (
            <div className="hidden sm:flex flex-wrap gap-1 mt-2.5">
              {post.hashtags.slice(0, 3).map((tag, idx) => (
                <span
                  key={idx}
                  className="text-[11px] font-semibold text-rose-700 dark:text-pink-300 bg-rose-50 dark:bg-pink-500/10 border border-rose-200/80 dark:border-pink-500/20 px-2 py-0.5 rounded-md"
                >
                  #{tag}
                </span>
              ))}
              {post.hashtags.length > 3 && (
                <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-500 self-center px-1">
                  +{post.hashtags.length - 3}
                </span>
              )}
            </div>
          )}

          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-center gap-1.5">
            {post.source_items && post.source_items.length > 0 && (
              <div className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-medium bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-500/20">
                <BookOpen className="w-3 h-3" />
                <span>
                  {post.source_items.length} {post.source_items.length === 1 ? 'source' : 'sources'}
                </span>
              </div>
            )}
            {isOutOfSync && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                Unsynced
              </span>
            )}
          </div>
        </div>

        {/* Action Footer */}
        <div className="pt-2 sm:pt-3 border-t border-stone-200/80 dark:border-white/5 flex items-center justify-between gap-1">
          <button
            type="button"
            onClick={() => onView(post)}
            aria-label="Preview post"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white px-2 py-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-white/5 transition-colors shrink-0"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Preview</span>
          </button>

          <div className="flex items-center gap-1 shrink-0">
            {post.status === 'FAILED' && onRetry && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onRetry(post.id)}
                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100 dark:hover:bg-amber-500/20 border border-amber-300 dark:border-amber-500/20 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isBusy ? 'animate-spin' : ''}`} />
                <span>Retry</span>
              </button>
            )}

            {(post.status === 'DRAFT' || post.status === 'PROCESSED') && onPublish && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onPublish(post.id)}
                className="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold text-white bg-slate-900 hover:bg-rose-600 dark:bg-gradient-to-r dark:from-pink-500 dark:to-purple-600 shadow-sm transition-colors disabled:opacity-60"
                title="Publish to Instagram"
              >
                {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3 h-3 sm:w-3.5 sm:h-3.5" />}
                <span>{isBusy ? '...' : 'Publish'}</span>
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onDelete(post.id)}
                className="p-1.5 rounded-lg text-slate-400 dark:text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors disabled:opacity-50"
                title="Delete post"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
