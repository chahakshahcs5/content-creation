'use client';

import React from 'react';
import { Post } from '../types';
import { PostStatusChip } from './PostStatusChip';
import { Instagram, Layers, Calendar, ExternalLink, RefreshCw, Send, Trash2, Loader2, Eye, BookOpen } from 'lucide-react';

interface Props {
  post: Post;
  onView: (post: Post) => void;
  onPublish?: (id: string) => void;
  onRetry?: (id: string) => void;
  onDelete?: (id: string) => void;
  busyId?: string | null;
}

export const PostCard: React.FC<Props> = ({ post, onView, onPublish, onRetry, onDelete, busyId }) => {
  const orderedMedia = [...(post.media || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const firstMedia = orderedMedia[0];
  const rawOriginal = firstMedia?.original_url;
  const isRenderableOriginal = rawOriginal && !/\.(pptx|pdf)$/i.test(rawOriginal);
  const previewImg = firstMedia?.processed_url || (isRenderableOriginal ? rawOriginal : null);
  const isCarousel = post.type === 'CAROUSEL' || orderedMedia.length > 1;
  const isBusy = busyId === post.id;

  const formattedDate = new Date(post.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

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
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <PostStatusChip status={post.status} />

          {isCarousel && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-900/80 text-white backdrop-blur-md shadow-sm border border-white/15">
              <Layers className="w-3.5 h-3.5 text-orange-300" />
              <span>{orderedMedia.length} slides</span>
            </span>
          )}
        </div>

        {/* Hover Preview Cue */}
        <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/10 transition-colors pointer-events-none" />

        {/* Instagram Published Badge */}
        {post.instagram_url && (
          <div className="absolute bottom-3 left-3">
            <a
              href={post.instagram_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-600/95 hover:bg-emerald-700 text-white shadow-md backdrop-blur-md hover:scale-105 transition-transform"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>Live on IG</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 mb-1.5">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Calendar className="w-3.5 h-3.5" />
              <span>{formattedDate}</span>
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-zinc-500">
              {post.type === 'CAROUSEL' ? 'Carousel' : 'Single'}
            </span>
          </div>

          <p
            onClick={() => onView(post)}
            className="text-sm text-slate-800 dark:text-zinc-200 line-clamp-2 cursor-pointer hover:text-rose-600 dark:hover:text-pink-300 transition-colors font-semibold leading-snug"
          >
            {post.caption || <span className="italic text-slate-400 dark:text-zinc-500">No caption provided</span>}
          </p>

          {post.hashtags && post.hashtags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2.5">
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

          {post.source_items && post.source_items.length > 0 && (
            <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-500/20">
              <BookOpen className="w-3 h-3" />
              <span>
                {post.source_items.length} {post.source_items.length === 1 ? 'source' : 'sources'}
              </span>
            </div>
          )}
        </div>

        {/* Action Footer */}
        <div className="pt-3 border-t border-stone-200/80 dark:border-white/5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onView(post)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-white/5 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>

          <div className="flex items-center gap-1.5">
            {post.status === 'FAILED' && onRetry && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onRetry(post.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100 dark:hover:bg-amber-500/20 border border-amber-300 dark:border-amber-500/20 transition-colors disabled:opacity-50"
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-slate-900 hover:bg-rose-600 dark:bg-gradient-to-r dark:from-pink-500 dark:to-purple-600 shadow-sm transition-colors disabled:opacity-60"
                title="Publish to Instagram"
              >
                {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>{isBusy ? 'Publishing...' : 'Publish'}</span>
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
