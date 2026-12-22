'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Post, SourceItem } from '@/types';
import { PostStatusChip } from '@/components/posts/PostStatusChip';
import { SourcesInput } from '@/components/forms/SourcesInput';
import { updatePost, syncPostCaption, fetchPost } from '@/lib/api-client';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Instagram,
  ExternalLink,
  Hash,
  BookOpen,
  Edit3,
  Send,
  RefreshCw,
  Trash2,
  Copy,
  Check,
  Maximize2,
} from 'lucide-react';

interface Props {
  post: Post | null;
  onClose: () => void;
  onPublish?: (id: string) => void;
  onRetry?: (id: string) => void;
  onDelete?: (id: string) => void;
  onUpdate?: (updated: Post) => void;
}

export const PostDetailModal: React.FC<Props> = ({
  post,
  onClose,
  onPublish,
  onRetry,
  onDelete,
  onUpdate,
}) => {
  const [mounted, setMounted] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [copied, setCopied] = useState(false);
  const [editingSources, setEditingSources] = useState(false);
  const [draftSources, setDraftSources] = useState<SourceItem[]>([]);
  const [savingSources, setSavingSources] = useState(false);
  const [sourcesError, setSourcesError] = useState<string | null>(null);
  const [editingCopy, setEditingCopy] = useState(false);
  const [draftCaption, setDraftCaption] = useState('');
  const [draftHashtags, setDraftHashtags] = useState('');
  const [savingCopy, setSavingCopy] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [syncingCaption, setSyncingCaption] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<'slides' | 'details'>('slides');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const touchStartX = useRef<number | null>(null);
  const isMultiTouch = useRef(false);
  const pinchStartDist = useRef<number | null>(null);
  const pinchStartZoom = useRef(1);
  const panStart = useRef<{ x: number; y: number } | null>(null);
  const panOrigin = useRef({ x: 0, y: 0 });
  const lastTapTime = useRef(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!post) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'contain';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFullscreen) {
          setIsFullscreen(false);
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowLeft' && mediaList.length > 1) {
        setActiveSlide((prev) => (prev > 0 ? prev - 1 : mediaList.length - 1));
      } else if (e.key === 'ArrowRight' && mediaList.length > 1) {
        setActiveSlide((prev) => (prev < mediaList.length - 1 ? prev + 1 : 0));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overscrollBehavior = prevOverscroll;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [post, onClose, isFullscreen]);

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [activeSlide, isFullscreen]);

  useEffect(() => {
    setActiveSlide(0);
    setMobileTab('slides');
    setIsFullscreen(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setCopied(false);
    setEditingSources(false);
    setDraftSources(post?.source_items || []);
    setSavingSources(false);
    setSourcesError(null);
    setEditingCopy(false);
    setDraftCaption(post?.caption || '');
    setDraftHashtags((post?.hashtags || []).map((t) => (t.startsWith('#') ? t : `#${t}`)).join(', '));
    setSavingCopy(false);
    setCopyError(null);
    setSyncingCaption(false);
    setSyncMessage(null);
    setSyncError(null);
  }, [post?.id, post?.source_items, post?.caption, post?.hashtags]);

  if (!mounted || !post) return null;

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

  const handleSaveSources = async () => {
    try {
      setSavingSources(true);
      setSourcesError(null);
      const updated = await updatePost(post.id, { source_items: draftSources });
      onUpdate?.(updated);
      setEditingSources(false);
    } catch (err) {
      setSourcesError(err instanceof Error ? err.message : 'Failed to save sources');
    } finally {
      setSavingSources(false);
    }
  };

  const handleSaveCopy = async () => {
    try {
      setSavingCopy(true);
      setCopyError(null);
      const parsedTags = draftHashtags
        .split(/[\s,]+/)
        .map((t) => t.trim().replace(/^#+/, ''))
        .filter(Boolean);
      const updated = await updatePost(post.id, {
        caption: draftCaption,
        hashtags: parsedTags,
      });
      onUpdate?.(updated);
      setEditingCopy(false);
    } catch (err) {
      setCopyError(err instanceof Error ? err.message : 'Failed to save caption & hashtags');
    } finally {
      setSavingCopy(false);
    }
  };

  const handleSyncCaption = async () => {
    try {
      setSyncingCaption(true);
      setSyncError(null);
      setSyncMessage(null);
      await syncPostCaption(post.id);
      const refreshed = await fetchPost(post.id);
      onUpdate?.(refreshed);
      setSyncMessage('Synced to Instagram');
      setTimeout(() => setSyncMessage(null), 2500);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Failed to sync caption to Instagram');
    } finally {
      setSyncingCaption(false);
    }
  };

  const currentVersion = post.version ?? 1;
  const isOutOfSync =
    post.status === 'PUBLISHED' &&
    post.synced_version !== undefined &&
    post.synced_version < currentVersion;

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length > 1) {
      isMultiTouch.current = true;
      touchStartX.current = null;
      return;
    }
    isMultiTouch.current = false;
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (isMultiTouch.current || e.touches.length > 0) {
      if (e.touches.length === 0) isMultiTouch.current = false;
      return;
    }
    if (touchStartX.current === null || mediaList.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX;
    if (endX === undefined) return;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) {
      setActiveSlide((prev) => (prev < mediaList.length - 1 ? prev + 1 : 0));
    } else {
      setActiveSlide((prev) => (prev > 0 ? prev - 1 : mediaList.length - 1));
    }
  };

  const handleFullscreenTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDist.current = Math.hypot(dx, dy);
      pinchStartZoom.current = zoom;
      panStart.current = null;
      touchStartX.current = null;
      isMultiTouch.current = true;
      return;
    }

    if (e.touches.length === 1) {
      const t = e.touches[0];
      const now = Date.now();
      if (now - lastTapTime.current < 280) {
        lastTapTime.current = 0;
        if (zoom > 1) {
          setZoom(1);
          setPan({ x: 0, y: 0 });
        } else {
          setZoom(2.5);
          setPan({ x: 0, y: 0 });
        }
        return;
      }
      lastTapTime.current = now;

      if (zoom > 1) {
        panStart.current = { x: t.clientX, y: t.clientY };
        panOrigin.current = pan;
        touchStartX.current = null;
      } else {
        touchStartX.current = t.clientX;
        panStart.current = null;
      }
    }
  };

  const handleFullscreenTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartDist.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const nextZoom = Math.min(4, Math.max(1, pinchStartZoom.current * (dist / pinchStartDist.current)));
      setZoom(nextZoom);
      if (nextZoom <= 1.02) {
        setPan({ x: 0, y: 0 });
      }
      return;
    }

    if (e.touches.length === 1 && zoom > 1 && panStart.current) {
      const t = e.touches[0];
      setPan({
        x: panOrigin.current.x + (t.clientX - panStart.current.x),
        y: panOrigin.current.y + (t.clientY - panStart.current.y),
      });
    }
  };

  const handleFullscreenTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length < 2) {
      pinchStartDist.current = null;
    }
    if (e.touches.length === 0) {
      panStart.current = null;
      if (zoom <= 1.05) {
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
      if (!isMultiTouch.current && zoom <= 1.05 && touchStartX.current !== null && mediaList.length > 1) {
        const endX = e.changedTouches[0]?.clientX;
        if (endX !== undefined) {
          const delta = endX - touchStartX.current;
          if (Math.abs(delta) >= 40) {
            if (delta < 0) {
              setActiveSlide((prev) => (prev < mediaList.length - 1 ? prev + 1 : 0));
            } else {
              setActiveSlide((prev) => (prev > 0 ? prev - 1 : mediaList.length - 1));
            }
          }
        }
      }
      touchStartX.current = null;
      isMultiTouch.current = false;
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 !m-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5 bg-slate-900/55 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200 overscroll-contain"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-7xl h-[92dvh] md:h-auto md:max-h-[92vh] bg-white dark:bg-zinc-900 rounded-t-3xl sm:rounded-3xl border border-stone-200 dark:border-white/10 overflow-hidden shadow-2xl flex flex-col md:flex-row overscroll-contain"
      >
        {/* Mobile Sticky Header & Tabs */}
        <div className="md:hidden shrink-0 border-b border-stone-200 dark:border-white/10 bg-white dark:bg-zinc-900 px-4 pt-3 pb-2.5 space-y-2.5">
          <div className="mx-auto w-10 h-1 rounded-full bg-stone-300 dark:bg-zinc-700" />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <PostStatusChip status={post.status} size="sm" />
              <span className="text-[11px] text-slate-500 dark:text-zinc-400 font-mono truncate">
                {new Date(post.created_at).toLocaleDateString()}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="p-2 rounded-full bg-stone-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-stone-100 dark:bg-zinc-800/80">
            <button
              type="button"
              onClick={() => setMobileTab('slides')}
              className={`py-2 rounded-lg text-xs font-bold transition-all ${
                mobileTab === 'slides'
                  ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400'
              }`}
            >
              Slides {mediaList.length > 0 ? `(${mediaList.length})` : ''}
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('details')}
              className={`py-2 rounded-lg text-xs font-bold transition-all inline-flex items-center justify-center gap-1.5 ${
                mobileTab === 'details'
                  ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400'
              }`}
            >
              <span>Caption &amp; Details</span>
              {isOutOfSync && <span className="w-2 h-2 rounded-full bg-amber-500" />}
            </button>
          </div>
        </div>

        {/* Desktop Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="hidden md:flex absolute top-4 right-4 z-10 p-2 rounded-full bg-white/90 dark:bg-black/60 text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white border border-stone-200 dark:border-white/10 shadow-sm transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: Slide Viewer + Thumbnails */}
        <div
          className={`${
            mobileTab === 'slides' ? 'flex flex-1 min-h-0' : 'hidden'
          } md:flex w-full md:w-[46%] shrink-0 bg-stone-100 dark:bg-zinc-950 flex-col justify-between md:border-r border-stone-200 dark:border-white/10 overflow-y-auto overscroll-contain md:overflow-hidden`}
        >
          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            style={{ touchAction: 'pan-y pinch-zoom' }}
            className="relative flex-1 flex items-center justify-center p-2 sm:p-4 min-h-[300px] md:min-h-[480px]"
          >
            {slideUrl ? (
              <>
                <img
                  src={slideUrl}
                  alt={`Slide ${activeSlide + 1}`}
                  onClick={() => setIsFullscreen(true)}
                  className="max-h-[62dvh] w-full md:w-auto object-contain rounded-xl shadow-md border border-stone-200/80 dark:border-white/10 select-none cursor-zoom-in"
                />
                <button
                  type="button"
                  onClick={() => setIsFullscreen(true)}
                  aria-label="Open slide fullscreen"
                  title="Fullscreen"
                  className="absolute top-3 right-3 p-2 rounded-full bg-slate-900/75 hover:bg-slate-900 text-white shadow-md backdrop-blur-sm border border-white/15 transition-colors"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </>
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
          {/* Mobile Quick Caption Snippet below Slides */}
          <div className="md:hidden px-4 py-3 bg-white dark:bg-zinc-900 border-t border-stone-200 dark:border-white/10 flex items-center justify-between gap-3">
            <p className="text-xs text-slate-700 dark:text-zinc-300 line-clamp-2 flex-1">
              {post.caption || <span className="italic text-slate-400">No caption</span>}
            </p>
            <button
              type="button"
              onClick={() => setMobileTab('details')}
              className="shrink-0 text-xs font-bold text-indigo-700 dark:text-indigo-300 px-2.5 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/10"
            >
              Details &rarr;
            </button>
          </div>
        </div>

        {/* Right: Metadata & Controls */}
        <div
          className={`${
            mobileTab === 'details' ? 'flex flex-1 min-h-0' : 'hidden'
          } md:flex w-full md:w-[54%] p-4 sm:p-6 flex-col justify-between overflow-y-auto overscroll-contain space-y-5`}
        >
          <div className="space-y-4">
            <div className="hidden md:flex flex-wrap items-center justify-between gap-2 pr-12">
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
              <div className="flex items-center justify-between mb-1.5 gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Caption & Copy
                </label>
                <div className="flex items-center gap-1.5">
                  {!editingCopy && (
                    <button
                      type="button"
                      onClick={() => {
                        setDraftCaption(post.caption || '');
                        setDraftHashtags(
                          (post.hashtags || []).map((t) => (t.startsWith('#') ? t : `#${t}`)).join(', ')
                        );
                        setEditingCopy(true);
                        setCopyError(null);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:text-indigo-900 dark:hover:text-indigo-200 px-2 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/20 transition-colors"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyCaption}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:text-rose-600 dark:hover:text-pink-400 px-2 py-1 rounded-lg bg-stone-100 dark:bg-zinc-800 transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied!' : 'Copy Full Post'}</span>
                  </button>
                </div>
              </div>
              {editingCopy ? (
                <div className="space-y-2.5 p-3 rounded-xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10">
                  <textarea
                    rows={5}
                    value={draftCaption}
                    disabled={savingCopy}
                    onChange={(e) => setDraftCaption(e.target.value)}
                    placeholder="Write your Instagram caption..."
                    className="w-full text-sm text-slate-800 dark:text-zinc-200 bg-white dark:bg-zinc-900 p-2.5 rounded-lg border border-stone-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 block mb-1">
                      Hashtags (comma or space separated)
                    </label>
                    <input
                      type="text"
                      value={draftHashtags}
                      disabled={savingCopy}
                      onChange={(e) => setDraftHashtags(e.target.value)}
                      placeholder="#India, #DataStory, #Explainer"
                      className="w-full text-xs text-slate-800 dark:text-zinc-200 bg-white dark:bg-zinc-900 px-2.5 py-2 rounded-lg border border-stone-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                    />
                  </div>
                  {copyError && (
                    <p className="text-xs text-rose-600 dark:text-rose-400">{copyError}</p>
                  )}
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={savingCopy}
                      onClick={() => {
                        setEditingCopy(false);
                        setCopyError(null);
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:bg-stone-200/70 dark:hover:bg-white/10 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={savingCopy}
                      onClick={handleSaveCopy}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-zinc-200 transition-colors disabled:opacity-50"
                    >
                      {savingCopy ? 'Saving...' : 'Save Caption'}
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-800 dark:text-zinc-200 whitespace-pre-wrap bg-stone-50 dark:bg-zinc-950/70 p-3.5 rounded-xl border border-stone-200/80 dark:border-white/5 leading-relaxed max-h-52 overflow-y-auto">
                  {post.caption || <span className="italic text-slate-400 dark:text-zinc-500">No caption</span>}
                </p>
              )}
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

            {/* Sources & References */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>
                    Sources ({editingSources ? draftSources.length : post.source_items?.length || 0})
                  </span>
                </label>
                {!editingSources && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftSources(post.source_items || []);
                      setEditingSources(true);
                      setSourcesError(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:text-indigo-900 dark:hover:text-indigo-200 px-2 py-0.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/80 dark:border-indigo-500/20 transition-colors"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>{post.source_items && post.source_items.length > 0 ? 'Edit' : 'Add Sources'}</span>
                  </button>
                )}
              </div>

              {editingSources ? (
                <div className="space-y-2.5 p-3 rounded-xl bg-stone-50 dark:bg-zinc-950/60 border border-stone-200 dark:border-white/10">
                  <SourcesInput
                    sources={draftSources}
                    onChange={setDraftSources}
                    disabled={savingSources}
                    compact
                  />
                  {sourcesError && (
                    <p className="text-xs text-rose-600 dark:text-rose-400">{sourcesError}</p>
                  )}
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={savingSources}
                      onClick={() => {
                        setEditingSources(false);
                        setDraftSources(post.source_items || []);
                        setSourcesError(null);
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-zinc-300 hover:bg-stone-200/70 dark:hover:bg-white/10 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={savingSources}
                      onClick={handleSaveSources}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-zinc-200 transition-colors disabled:opacity-50"
                    >
                      {savingSources ? 'Saving...' : 'Save Sources'}
                    </button>
                  </div>
                </div>
              ) : post.source_items && post.source_items.length > 0 ? (
                <ul className="space-y-1.5 bg-stone-50 dark:bg-zinc-950/60 p-3 rounded-xl border border-stone-200/70 dark:border-white/5">
                  {post.source_items.map((src, idx) => (
                    <li
                      key={`${src.title}-${idx}`}
                      className="text-xs text-slate-700 dark:text-zinc-300 flex items-start gap-2 leading-relaxed"
                    >
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium text-slate-800 dark:text-zinc-200">{src.title}</p>
                        {src.url && (
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-indigo-700 dark:text-indigo-300 underline underline-offset-2 hover:text-indigo-900 break-all"
                          >
                            {src.url}
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs italic text-slate-400 dark:text-zinc-500 bg-stone-50/60 dark:bg-zinc-950/40 px-3 py-2 rounded-xl border border-dashed border-stone-200 dark:border-white/10">
                  No sources recorded yet. Click &ldquo;Add Sources&rdquo; to attach references.
                </p>
              )}
            </div>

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

          {/* Sync feedback */}
          {(syncError || syncMessage || isOutOfSync) && (
            <div className="pt-2">
              {syncError && (
                <p className="text-xs text-rose-600 dark:text-rose-400">{syncError}</p>
              )}
              {syncMessage && (
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{syncMessage}</p>
              )}
              {isOutOfSync && !syncError && !syncMessage && (
                <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
                  Local v{currentVersion} has unsynced caption, hashtag, or source edits (Instagram is on v{post.synced_version}).
                </p>
              )}
            </div>
          )}

          {/* Action Footer */}
          <div className="sticky bottom-0 md:static bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md pt-3 pb-2 md:pb-0 md:pt-4 border-t border-stone-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2.5">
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

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
              {post.status === 'PUBLISHED' && post.instagram_post_id && (
                <button
                  type="button"
                  disabled={syncingCaption || editingCopy || editingSources}
                  onClick={handleSyncCaption}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-50 ${
                    isOutOfSync
                      ? 'text-white bg-indigo-600 hover:bg-indigo-700 shadow-md'
                      : 'text-slate-700 dark:text-zinc-200 bg-stone-100 dark:bg-zinc-800 hover:bg-stone-200 dark:hover:bg-zinc-700 border border-stone-200 dark:border-white/10'
                  }`}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncingCaption ? 'animate-spin' : ''}`} />
                  <span>{syncingCaption ? 'Syncing...' : 'Sync Caption to Instagram'}</span>
                </button>
              )}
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

      {isFullscreen && slideUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen slide preview"
          onClick={() => setIsFullscreen(false)}
          className="fixed inset-0 z-[60] bg-black/95 flex flex-col justify-between overflow-hidden overscroll-contain animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between px-4 py-3 text-white shrink-0"
          >
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold tracking-wide bg-white/10 px-3 py-1 rounded-full">
                {mediaList.length > 1 ? `Slide ${activeSlide + 1} of ${mediaList.length}` : 'Slide Preview'}
              </span>
              {zoom > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  className="text-xs font-bold bg-pink-500/80 hover:bg-pink-500 text-white px-2.5 py-1 rounded-full transition-colors"
                >
                  {zoom.toFixed(1)}× • Reset
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              aria-label="Exit fullscreen"
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleFullscreenTouchStart}
            onTouchMove={handleFullscreenTouchMove}
            onTouchEnd={handleFullscreenTouchEnd}
            style={{ touchAction: 'none' }}
            className="relative flex-1 min-h-0 overflow-hidden flex items-center justify-center px-2 sm:px-10 py-2"
          >
            <img
              src={slideUrl}
              alt={`Slide ${activeSlide + 1} fullscreen`}
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transition: pinchStartDist.current || panStart.current ? 'none' : 'transform 150ms ease-out',
              }}
              className="max-h-full max-w-full object-contain select-none rounded-lg will-change-transform"
            />

            {mediaList.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveSlide((prev) => (prev > 0 ? prev - 1 : mediaList.length - 1))}
                  aria-label="Previous slide"
                  className="absolute left-2 sm:left-4 p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/15 transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSlide((prev) => (prev < mediaList.length - 1 ? prev + 1 : 0))}
                  aria-label="Next slide"
                  className="absolute right-2 sm:right-4 p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/15 transition-colors"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          {mediaList.length > 1 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="px-4 py-3 flex items-center justify-start sm:justify-center gap-2 overflow-x-auto border-t border-white/10 shrink-0"
            >
              {mediaList.map((m, idx) => {
                const thumb = m.processed_url || m.original_url;
                const active = idx === activeSlide;
                return (
                  <button
                    key={m.id || idx}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    className={`relative w-10 h-12 rounded-md overflow-hidden shrink-0 border-2 transition-all ${
                      active ? 'border-pink-500 scale-105' : 'border-transparent opacity-55 hover:opacity-100'
                    }`}
                  >
                    {thumb && <img src={thumb} alt={`Slide ${idx + 1}`} className="w-full h-full object-cover" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>,
    document.body
  );
};
