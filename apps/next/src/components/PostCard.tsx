'use client';

import React from 'react';
import { Post } from '../types';
import { PostStatusChip } from './PostStatusChip';
import { Instagram, Layers, Calendar, ExternalLink, RefreshCw, Send, Trash2 } from 'lucide-react';

interface Props {
  post: Post;
  onView: (post: Post) => void;
  onPublish?: (id: string) => void;
  onRetry?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export const PostCard: React.FC<Props> = ({ post, onView, onPublish, onRetry, onDelete }) => {
  const firstMedia = post.media?.[0];
  const previewImg = firstMedia?.processed_url || firstMedia?.original_url;
  const isCarousel = post.type === 'CAROUSEL' || (post.media && post.media.length > 1);

  const formattedDate = new Date(post.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="glass-card rounded-2xl border border-white/5 overflow-hidden flex flex-col justify-between group">
      {/* Top Media Thumbnail */}
      <div
        onClick={() => onView(post)}
        className="relative h-48 w-full bg-zinc-950 overflow-hidden cursor-pointer"
      >
        {previewImg ? (
          <img
            src={previewImg}
            alt={post.caption || 'Post image'}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-zinc-900/80 text-zinc-500">
            <span>No Preview Available</span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-transparent to-transparent opacity-80" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <PostStatusChip status={post.status} />

          {isCarousel && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-black/60 backdrop-blur-md text-white border border-white/10 shadow-sm">
              <Layers className="w-3.5 h-3.5 text-pink-400" />
              <span>{post.media?.length || 'Carousel'}</span>
            </span>
          )}
        </div>

        {/* Instagram Published Badge */}
        {post.instagram_url && (
          <div className="absolute bottom-3 left-3">
            <a
              href={post.instagram_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-pink-500/80 to-purple-600/80 text-white backdrop-blur-md hover:scale-105 transition-transform"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>View on Instagram</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}
      </div>

      {/* Post Body Info */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-zinc-500 mb-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>{formattedDate}</span>
          </div>

          <p
            onClick={() => onView(post)}
            className="text-sm text-zinc-200 line-clamp-2 cursor-pointer hover:text-pink-300 transition-colors font-medium leading-relaxed"
          >
            {post.caption || <span className="italic text-zinc-500">No caption provided</span>}
          </p>

          {post.hashtags && post.hashtags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2.5">
              {post.hashtags.slice(0, 3).map((tag, idx) => (
                <span
                  key={idx}
                  className="text-[11px] font-medium text-pink-400/90 bg-pink-500/10 px-2 py-0.5 rounded-md"
                >
                  #{tag}
                </span>
              ))}
              {post.hashtags.length > 3 && (
                <span className="text-[11px] text-zinc-500 self-center">
                  +{post.hashtags.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* Card Footer Actions */}
        <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onView(post)}
            className="text-xs font-semibold text-zinc-400 hover:text-white px-2.5 py-1 rounded-lg hover:bg-white/5 transition-colors"
          >
            Details
          </button>

          <div className="flex items-center gap-1.5">
            {post.status === 'FAILED' && onRetry && (
              <button
                type="button"
                onClick={() => onRetry(post.id)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 transition-colors"
                title="Retry processing & publishing"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            )}

            {(post.status === 'DRAFT' || post.status === 'PROCESSED') && onPublish && (
              <button
                type="button"
                onClick={() => onPublish(post.id)}
                className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 shadow-sm transition-all"
                title="Publish to Instagram"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Publish</span>
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(post.id)}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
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
