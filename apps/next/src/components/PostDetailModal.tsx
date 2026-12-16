'use client';

import React, { useEffect, useState } from 'react';
import { Post } from '../types';
import { PostStatusChip } from './PostStatusChip';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Instagram,
  ExternalLink,
  Hash,
  Send,
  RefreshCw,
  Trash2,
  Copy,
  Check,
} from 'lucide-react';

interface Props {
  post: Post | null;
  onClose: () => void;
  onPublish?: (id: string) => void;
  onRetry?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export const PostDetailModal: React.FC<Props> = ({ post, onClose, onPublish, onRetry, onDelete }) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setActiveSlide(0);
    setCopied(false);
  }, [post?.id]);

  if (!post) return null;

  const mediaList = [...(post.media || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const currentMedia = mediaList[activeSlide];
  const rawOriginal = currentMedia?.original_url;
  const isRenderableOriginal = rawOriginal && !/\.(pptx|pdf)$/i.test(rawOriginal);
  const slideUrl = currentMedia?.processed_url || (isRenderableOriginal ? rawOriginal : null);

  const handleCopyCaption = async () => {
    const tags = (post.hashtags || []).map((t) => (t.startsWith('#') ? t : `#${t}`)).join(' ');
    const fullText = [post.caption, tags].filter(Boolean).join('\n\n');
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/55 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl max-h-[92vh] bg-white dark:bg-zinc-900 rounded-3xl border border-stone-200 dark:border-white/10 overflow-hidden shadow-2xl flex flex-col md:flex-row"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/90 dark:bg-black/60 text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white border border-stone-200 dark:border-white/10 shadow-sm transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: Slide Viewer + Thumbnails */}
        <div className="w-full md:w-[46%] bg-stone-100 dark:bg-zinc-950 flex flex-col justify-between border-b md:border-b-0 md:border-r border-stone-200 dark:border-white/10">
          <div className="relative flex-1 flex items-center justify-center p-4 min-h-[320px] md:min-h-[480px]">
            {slideUrl ? (
              <img
                src={slideUrl}
                alt={`Slide ${activeSlide + 1}`}
                className="max-h-[60vh] w-auto object-contain rounded-xl shadow-md border border-stone-200/80 dark:border-white/10"
              />
            ) : (
              <div className="text-slate-400 dark:text-zinc-500 text-sm">No preview available</div>
            )}

            {mediaList.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveSlide((prev) => (prev > 0 ? prev - 1 : mediaList.length - 1))}
                  className="absolute left-3 p-2 rounded-full bg-white/90 dark:bg-black/70 text-slate-800 dark:text-white shadow-md border border-stone-200 dark:border-white/10 hover:scale-105 transition-all"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSlide((prev) => (prev < mediaList.length - 1 ? prev + 1 : 0))}
                  className="absolute right-3 p-2 rounded-full bg-white/90 dark:bg-black/70 text-slate-800 dark:text-white shadow-md border border-stone-200 dark:border-white/10 hover:scale-105 transition-all"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                <div className="absolute bottom-3 px-3 py-1 rounded-full bg-slate-900/85 text-white text-xs font-bold shadow">
                  {activeSlide + 1} / {mediaList.length}
                </div>
              </>
            )}
          </div>

          {/* Interactive Slide Strip */}
          {mediaList.length > 1 && (
            <div className="px-4 py-3 bg-white/80 dark:bg-zinc-900/80 border-t border-stone-200 dark:border-white/5 flex items-center gap-2 overflow-x-auto">
              {mediaList.map((m, idx) => {
                const thumb = m.processed_url || m.original_url;
                const active = idx === activeSlide;
                return (
                  <button
                    key={m.id || idx}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    className={`relative w-11 h-14 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                      active
                        ? 'border-rose-600 dark:border-pink-500 scale-105 shadow-sm'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    {thumb && <img src={thumb} alt={`Slide ${idx + 1}`} className="w-full h-full object-cover" />}
                    <span className="absolute bottom-0.5 right-0.5 px-1 rounded text-[9px] font-bold bg-black/75 text-white">
                      {idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Metadata & Controls */}
        <div className="w-full md:w-[54%] p-6 flex flex-col justify-between overflow-y-auto space-y-5">
          <div className="space-y-4 pr-6 sm:pr-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <PostStatusChip status={post.status} size="md" />
              <span className="text-xs text-slate-500 dark:text-zinc-400 font-mono">
                {new Date(post.created_at).toLocaleString()}
              </span>
            </div>

            {post.instagram_url && (
              <a
                href={post.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-50 dark:bg-pink-500/10 border border-emerald-200 dark:border-pink-500/20 text-emerald-800 dark:text-pink-300 hover:bg-emerald-100/80 transition-colors group"
              >
                <div className="flex items-center gap-2.5">
                  <Instagram className="w-5 h-5 text-emerald-700 dark:text-pink-400" />
                  <span className="text-xs font-bold">Published Live on Instagram</span>
                </div>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Caption & Copy
                </label>
                <button
                  type="button"
                  onClick={handleCopyCaption}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:text-rose-600 dark:hover:text-pink-400 px-2 py-1 rounded-lg bg-stone-100 dark:bg-zinc-800 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy Full Post'}</span>
                </button>
              </div>
              <p className="text-sm text-slate-800 dark:text-zinc-200 whitespace-pre-wrap bg-stone-50 dark:bg-zinc-950/70 p-3.5 rounded-xl border border-stone-200/80 dark:border-white/5 leading-relaxed max-h-52 overflow-y-auto">
                {post.caption || <span className="italic text-slate-400 dark:text-zinc-500">No caption</span>}
              </p>
            </div>

            {post.hashtags && post.hashtags.length > 0 && (
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1">
                  <Hash className="w-3.5 h-3.5" /> Hashtags ({post.hashtags.length})
                </label>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {post.hashtags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-rose-50 dark:bg-pink-500/10 text-rose-700 dark:text-pink-300 border border-rose-200 dark:border-pink-500/20"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {post.alt_text && (
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Alt Text
                </label>
                <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400 bg-stone-50 dark:bg-zinc-950/60 p-2.5 rounded-xl border border-stone-200/70 dark:border-white/5 leading-relaxed">
                  {post.alt_text}
                </p>
              </div>
            )}

            {currentMedia && (
              <div className="p-3 rounded-xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200/80 dark:border-white/5 text-xs text-slate-600 dark:text-zinc-400 space-y-1">
                <div className="flex justify-between">
                  <span>Slide Asset Type:</span>
                  <span className="font-semibold text-slate-900 dark:text-zinc-200">{currentMedia.mime_type}</span>
                </div>
                {currentMedia.width && currentMedia.height && (
                  <div className="flex justify-between">
                    <span>Resolution:</span>
                    <span className="font-semibold text-slate-900 dark:text-zinc-200">
                      {currentMedia.width} × {currentMedia.height} px
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action Footer */}
          <div className="pt-4 border-t border-stone-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
            {onDelete && (
              <button
                type="button"
                onClick={() => {
                  onDelete(post.id);
                  onClose();
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 border border-rose-200 dark:border-rose-500/20 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            )}

            <div className="flex items-center gap-2">
              {post.status === 'FAILED' && onRetry && (
                <button
                  type="button"
                  onClick={() => {
                    onRetry(post.id);
                    onClose();
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/20 hover:bg-amber-100 dark:hover:bg-amber-500/30 border border-amber-300 dark:border-amber-500/30 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Retry Post</span>
                </button>
              )}

              {(post.status === 'DRAFT' || post.status === 'PROCESSED') && onPublish && (
                <button
                  type="button"
                  onClick={() => {
                    onPublish(post.id);
                    onClose();
                  }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-rose-600 dark:bg-gradient-to-r dark:from-pink-500 dark:to-purple-600 shadow-md transition-all hover:scale-[1.02]"
                >
                  <Send className="w-4 h-4" />
                  <span>Publish to Instagram</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
