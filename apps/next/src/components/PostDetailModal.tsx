'use client';

import React, { useState } from 'react';
import { Post } from '../types';
import { PostStatusChip } from './PostStatusChip';
import { X, ChevronLeft, ChevronRight, Instagram, ExternalLink, Calendar, Hash, Send, RefreshCw, Trash2 } from 'lucide-react';

interface Props {
  post: Post | null;
  onClose: () => void;
  onPublish?: (id: string) => void;
  onRetry?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export const PostDetailModal: React.FC<Props> = ({ post, onClose, onPublish, onRetry, onDelete }) => {
  const [activeSlide, setActiveSlide] = useState(0);

  if (!post) return null;

  const mediaList = post.media || [];
  const currentMedia = mediaList[activeSlide];
  const slideUrl = currentMedia?.processed_url || currentMedia?.original_url;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[90vh] glass-panel rounded-3xl border border-white/10 overflow-hidden shadow-2xl flex flex-col md:flex-row">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/60 text-zinc-400 hover:text-white backdrop-blur-md border border-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Side: Media Slides Preview */}
        <div className="w-full md:w-1/2 bg-zinc-950 flex flex-col items-center justify-center relative min-h-[320px] md:min-h-[500px]">
          {slideUrl ? (
            <img
              src={slideUrl}
              alt={`Slide ${activeSlide + 1}`}
              className="w-full h-full object-contain max-h-[520px]"
            />
          ) : (
            <div className="text-zinc-500 text-sm">No preview available</div>
          )}

          {/* Carousel Arrows */}
          {mediaList.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setActiveSlide((prev) => (prev > 0 ? prev - 1 : mediaList.length - 1))}
                className="absolute left-3 p-2 rounded-full bg-black/60 text-white backdrop-blur-md border border-white/10 hover:bg-black/80 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => setActiveSlide((prev) => (prev < mediaList.length - 1 ? prev + 1 : 0))}
                className="absolute right-3 p-2 rounded-full bg-black/60 text-white backdrop-blur-md border border-white/10 hover:bg-black/80 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              {/* Dots / Page Counter */}
              <div className="absolute bottom-3 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10">
                <span className="text-xs font-semibold text-white">
                  {activeSlide + 1} / {mediaList.length}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Right Side: Post Metadata & Controls */}
        <div className="w-full md:w-1/2 p-6 flex flex-col justify-between overflow-y-auto space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <PostStatusChip status={post.status} size="md" />
              <span className="text-xs text-zinc-500 font-mono">
                {new Date(post.created_at).toLocaleString()}
              </span>
            </div>

            {/* Instagram Link if published */}
            {post.instagram_url && (
              <a
                href={post.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-amber-500/10 border border-pink-500/20 text-pink-300 hover:text-white transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <Instagram className="w-5 h-5 text-pink-400 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-semibold">Published on Instagram</span>
                </div>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}

            {/* Caption */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Caption
              </label>
              <p className="mt-1 text-sm text-zinc-200 whitespace-pre-wrap bg-zinc-900/60 p-3.5 rounded-xl border border-white/5 font-sans leading-relaxed">
                {post.caption || <span className="italic text-zinc-500">No caption</span>}
              </p>
            </div>

            {/* Hashtags */}
            {post.hashtags && post.hashtags.length > 0 && (
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1">
                  <Hash className="w-3.5 h-3.5" /> Hashtags
                </label>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {post.hashtags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-0.5 rounded-lg text-xs font-medium bg-pink-500/10 text-pink-300 border border-pink-500/20"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Media Details */}
            {currentMedia && (
              <div className="p-3 rounded-xl bg-zinc-900/40 border border-white/5 text-xs text-zinc-400 space-y-1">
                <div className="flex justify-between">
                  <span>Type:</span>
                  <span className="font-semibold text-zinc-200">{currentMedia.mime_type}</span>
                </div>
                {currentMedia.width && currentMedia.height && (
                  <div className="flex justify-between">
                    <span>Dimensions:</span>
                    <span className="font-semibold text-zinc-200">
                      {currentMedia.width} x {currentMedia.height} px
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action Footer */}
          <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
            {onDelete && (
              <button
                type="button"
                onClick={() => {
                  onDelete(post.id);
                  onClose();
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Post</span>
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
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-amber-300 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 transition-colors"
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
                  className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 shadow-lg shadow-pink-500/20 transition-all hover:scale-105"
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
