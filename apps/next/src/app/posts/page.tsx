'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  Filter,
  Layers,
  PlusCircle,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import {
  deletePost,
  fetchPosts,
  processPost,
  publishPost,
} from '@/lib/api-client';
import type { Post, PostStatus, PostType } from '@/types';
import { PostCard } from '@/components/PostCard';
import { PostDetailModal } from '@/components/PostDetailModal';

type StatusFilter = 'ALL' | PostStatus;
type TypeFilter = 'ALL' | PostType;

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'DRAFT', label: 'Drafts' },
  { value: 'PROCESSED', label: 'Processed' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'FAILED', label: 'Failed' },
];

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: 'ALL', label: 'All Types' },
  { value: 'CAROUSEL', label: 'Carousels' },
  { value: 'IMAGE', label: 'Single Images' },
];

const VALID_STATUSES = new Set<StatusFilter>(STATUS_OPTIONS.map((o) => o.value));

function PostsGalleryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialStatusParam = searchParams.get('status')?.toUpperCase() as StatusFilter | undefined;
  const resolvedInitialStatus: StatusFilter =
    initialStatusParam && VALID_STATUSES.has(initialStatusParam)
      ? initialStatusParam
      : 'ALL';

  const [posts, setPosts] = useState<Post[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(resolvedInitialStatus);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const param = searchParams.get('status')?.toUpperCase() as StatusFilter | undefined;
    if (param && VALID_STATUSES.has(param)) {
      setStatusFilter(param);
    } else if (!param) {
      setStatusFilter('ALL');
    }
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadPosts = useCallback(
    async (isManual = false) => {
      try {
        if (isManual) setRefreshing(true);
        else setLoading(true);
        setError(null);
        const items = await fetchPosts({
          status: statusFilter !== 'ALL' ? statusFilter : undefined,
          type: typeFilter !== 'ALL' ? typeFilter : undefined,
          search: debouncedSearch || undefined,
        });
        setPosts(items);
        setSelectedPost((prev) =>
          prev ? items.find((item) => item.id === prev.id) ?? prev : null
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load posts');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [statusFilter, typeFilter, debouncedSearch]
  );

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleStatusChange = (nextStatus: StatusFilter) => {
    setStatusFilter(nextStatus);
    const params = new URLSearchParams(searchParams.toString());
    if (nextStatus === 'ALL') {
      params.delete('status');
    } else {
      params.set('status', nextStatus);
    }
    const qs = params.toString();
    router.replace(qs ? `/posts?${qs}` : '/posts', { scroll: false });
  };

  const handlePublish = async (id: string) => {
    if (!confirm('Publish this post to Instagram now?')) return;
    try {
      setBusyId(id);
      setError(null);
      await publishPost(id);
      await loadPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish post');
    } finally {
      setBusyId(null);
    }
  };

  const handleRetry = async (id: string) => {
    try {
      setBusyId(id);
      setError(null);
      await processPost(id);
      await loadPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reprocess post');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this post permanently? This cannot be undone.')) return;
    try {
      setBusyId(id);
      setError(null);
      await deletePost(id);
      if (selectedPost?.id === id) setSelectedPost(null);
      await loadPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete post');
    } finally {
      setBusyId(null);
    }
  };

  const clearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setTypeFilter('ALL');
    handleStatusChange('ALL');
  };

  const hasActiveFilters =
    statusFilter !== 'ALL' || typeFilter !== 'ALL' || searchInput.trim().length > 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Drafts & Posts
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            Inspect rendered 4:5 slides, edit filters, and publish ready drafts to Instagram.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => loadPosts(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700 hover:bg-stone-50 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          <Link
            href="/create"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-orange-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-rose-500/20 hover:from-rose-700 hover:to-orange-600 transition-all"
          >
            <PlusCircle className="h-4 w-4" />
            New Post
          </Link>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="rounded-2xl border border-stone-200/90 bg-white dark:border-white/10 dark:bg-white/[0.03] p-4 shadow-sm space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search captions or hashtags..."
              className="w-full rounded-xl border border-stone-200 bg-stone-50/70 pl-10 pr-9 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-400 focus:bg-white focus:outline-none dark:border-white/10 dark:bg-black/30 dark:text-white dark:placeholder:text-zinc-500"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-stone-200/60 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-zinc-200"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Format Selector + Count */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 p-1 dark:border-white/10 dark:bg-black/20">
              {TYPE_OPTIONS.map((option) => {
                const active = typeFilter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setTypeFilter(option.value)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-white/15 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-stone-50 hover:text-slate-900 dark:border-white/10 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white transition-colors"
              >
                <X className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-stone-100 dark:border-white/5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-zinc-400">
              <Filter className="h-3.5 w-3.5" />
              Status:
            </span>
            {STATUS_OPTIONS.map((option) => {
              const active = statusFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleStatusChange(option.value)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900'
                      : 'border border-stone-200 bg-stone-50 text-slate-600 hover:border-stone-300 hover:bg-stone-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400 dark:hover:text-white'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            {loading ? 'Loading posts...' : `${posts.length} ${posts.length === 1 ? 'post' : 'posts'} shown`}
          </p>
        </div>
      </div>

      {/* Inline Error Banner */}
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => setError(null)}
            className="rounded-lg p-1 text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-500/20"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Grid / Loading / Empty */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[...Array(8)].map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-white/10 dark:bg-white/[0.02] p-3 space-y-3 animate-pulse"
            >
              <div className="aspect-[4/5] w-full rounded-xl bg-stone-200/80 dark:bg-white/5" />
              <div className="h-4 w-3/4 rounded bg-stone-200/80 dark:bg-white/5" />
              <div className="h-3 w-1/2 rounded bg-stone-200/60 dark:bg-white/5" />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white/80 dark:border-white/15 dark:bg-white/[0.02] px-6 py-16 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-slate-500 dark:bg-white/5 dark:text-zinc-400">
            <Layers className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <p className="text-base font-semibold text-slate-900 dark:text-white">
              {hasActiveFilters ? 'No matching posts' : 'No posts uploaded yet'}
            </p>
            <p className="text-sm text-slate-500 dark:text-zinc-400">
              {hasActiveFilters
                ? 'Try clearing your search or switching the status filter.'
                : 'Upload a PowerPoint presentation or single image to get started.'}
            </p>
          </div>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-stone-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10 transition-colors"
            >
              Reset Filters
            </button>
          ) : (
            <Link
              href="/create"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-zinc-200 transition-colors"
            >
              <PlusCircle className="h-4 w-4" />
              Create New Post
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onView={setSelectedPost}
              onPublish={handlePublish}
              onRetry={handleRetry}
              onDelete={handleDelete}
              busyId={busyId}
            />
          ))}
        </div>
      )}

      <PostDetailModal
        post={selectedPost}
        onClose={() => setSelectedPost(null)}
        onPublish={handlePublish}
        onRetry={handleRetry}
        onDelete={handleDelete}
        onUpdate={(updated) => {
          setSelectedPost(updated);
          setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        }}
      />
    </div>
  );
}

export default function PostsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-10 w-56 rounded-xl bg-stone-200/80 dark:bg-white/5 animate-pulse" />
          <div className="h-28 rounded-2xl bg-white dark:bg-white/[0.03] border border-stone-200 dark:border-white/10 animate-pulse" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, idx) => (
              <div
                key={idx}
                className="aspect-[4/5] rounded-2xl bg-stone-200/70 dark:bg-white/5 animate-pulse"
              />
            ))}
          </div>
        </div>
      }
    >
      <PostsGalleryContent />
    </Suspense>
  );
}
