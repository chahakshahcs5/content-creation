'use client';

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Filter,
  Layers,
  LayoutGrid,
  List,
  PlusCircle,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  deletePost,
  fetchPosts,
  processPost,
  publishPost,
  type PostsMeta,
  type PostSort,
} from '@/lib/api-client';
import type { Post, PostStatus, PostType } from '@/types';
import { PostCard } from '@/components/posts/PostCard';
import { PostDetailModal } from '@/components/posts/PostDetailModal';
import { ModernSelect } from '@/components/ui/ModernSelect';
import { useConfirm } from '@/components/ui/ConfirmModal';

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

const SORT_OPTIONS: { value: PostSort; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'updated', label: 'Recently updated' },
  { value: 'published', label: 'Recently published' },
];

const PER_PAGE_OPTIONS = [12, 24, 48, 96];
const DEFAULT_PER_PAGE = 24;

const VALID_STATUSES = new Set<StatusFilter>(STATUS_OPTIONS.map((o) => o.value));
const VALID_TYPES = new Set<TypeFilter>(TYPE_OPTIONS.map((o) => o.value));
const VALID_SORTS = new Set<PostSort>(SORT_OPTIONS.map((o) => o.value));

function positiveInt(value: string | null): number | null {
  if (!value) return null;
  const parsed = parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

/** 1 .. total with ellipses around the current page, e.g. 1 ... 4 [5] 6 ... 12 */
function pageItems(current: number, total: number): (number | 'gap')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const wanted = new Set<number>([1, total, current, current - 1, current + 1]);
  const pages = Array.from(wanted).filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | 'gap')[] = [];
  let prev = 0;
  for (const p of pages) {
    if (p - prev > 1) out.push('gap');
    out.push(p);
    prev = p;
  }
  return out;
}

function PostsGalleryContent() {
  const router = useRouter();
  const confirmDialog = useConfirm();
  const searchParams = useSearchParams();

  const initialStatusParam = searchParams.get('status')?.toUpperCase() as StatusFilter | undefined;
  const initialTypeParam = searchParams.get('type')?.toUpperCase() as TypeFilter | undefined;
  const initialSearch = searchParams.get('q') || '';
  const initialFrom = searchParams.get('from') || '';
  const initialTo = searchParams.get('to') || '';
  const initialSortParam = (searchParams.get('sort') || 'newest') as PostSort;
  const initialPage = positiveInt(searchParams.get('page')) ?? 1;
  const initialPerPage = positiveInt(searchParams.get('per_page')) ?? DEFAULT_PER_PAGE;

  const [posts, setPosts] = useState<Post[]>([]);
  const [meta, setMeta] = useState<PostsMeta>({
    total: 0,
    page: initialPage,
    limit: initialPerPage,
    totalPages: 0,
  });
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    initialStatusParam && VALID_STATUSES.has(initialStatusParam) ? initialStatusParam : 'ALL'
  );
  const [typeFilter, setTypeFilter] = useState<TypeFilter>(
    initialTypeParam && VALID_TYPES.has(initialTypeParam) ? initialTypeParam : 'ALL'
  );
  const [sort, setSort] = useState<PostSort>(VALID_SORTS.has(initialSortParam) ? initialSortParam : 'newest');
  const [page, setPage] = useState<number>(initialPage);
  const [perPage, setPerPage] = useState<number>(
    PER_PAGE_OPTIONS.includes(initialPerPage) ? initialPerPage : DEFAULT_PER_PAGE
  );
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [fromDate, setFromDate] = useState(initialFrom);
  const [toDate, setToDate] = useState(initialTo);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const previousSearch = useRef(initialSearch);

  // Debounce the search box.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput.trim()), 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // A new search term always starts from page 1.
  useEffect(() => {
    if (previousSearch.current !== debouncedSearch) {
      previousSearch.current = debouncedSearch;
      setPage(1);
    }
  }, [debouncedSearch]);

  // Mirror every control into the URL so links are shareable and back works.
  useEffect(() => {
    const params = new URLSearchParams();
    if (statusFilter !== 'ALL') params.set('status', statusFilter);
    if (typeFilter !== 'ALL') params.set('type', typeFilter);
    if (debouncedSearch) params.set('q', debouncedSearch);
    if (fromDate) params.set('from', fromDate);
    if (toDate) params.set('to', toDate);
    if (sort !== 'newest') params.set('sort', sort);
    if (page > 1) params.set('page', String(page));
    if (perPage !== DEFAULT_PER_PAGE) params.set('per_page', String(perPage));
    const qs = params.toString();
    router.replace(qs ? `/posts?${qs}` : '/posts', { scroll: false });
  }, [statusFilter, typeFilter, debouncedSearch, fromDate, toDate, sort, page, perPage, router]);

  const loadPosts = useCallback(
    async (isManual = false) => {
      try {
        if (isManual) setRefreshing(true);
        else setLoading(true);
        setError(null);
        const result = await fetchPosts({
          status: statusFilter !== 'ALL' ? statusFilter : undefined,
          type: typeFilter !== 'ALL' ? typeFilter : undefined,
          search: debouncedSearch || undefined,
          from: fromDate || undefined,
          to: toDate || undefined,
          sort,
          page,
          limit: perPage,
        });
        setPosts(result.items);
        setMeta(result.meta);
        setSelectedPost((prev) =>
          prev ? result.items.find((item) => item.id === prev.id) ?? prev : null
        );
        if (page > 1 && (result.meta.totalPages === 0 || page > result.meta.totalPages)) {
          setPage(Math.max(result.meta.totalPages, 1));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load posts');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [statusFilter, typeFilter, debouncedSearch, fromDate, toDate, sort, page, perPage]
  );

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleStatusChange = (nextStatus: StatusFilter) => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  const handleTypeChange = (nextType: TypeFilter) => {
    setTypeFilter(nextType);
    setPage(1);
  };

  const handleSortChange = (nextSort: PostSort) => {
    setSort(nextSort);
    setPage(1);
  };

  const handlePerPageChange = (nextPerPage: number) => {
    setPerPage(nextPerPage);
    setPage(1);
  };

  const handleFromDateChange = (value: string) => {
    setFromDate(value);
    setPage(1);
  };

  const handleToDateChange = (value: string) => {
    setToDate(value);
    setPage(1);
  };

  const handlePublish = async (id: string) => {
    const ok = await confirmDialog({
      title: 'Publish to Instagram',
      message: 'This post will be uploaded and published live to your Instagram account now.',
      confirmLabel: 'Publish Now',
      tone: 'primary',
    });
    if (!ok) return;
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
    const ok = await confirmDialog({
      title: 'Delete post permanently?',
      message: 'This post and its uploaded slide media will be removed permanently. This cannot be undone.',
      confirmLabel: 'Delete Post',
      tone: 'danger',
    });
    if (!ok) return;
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
    setStatusFilter('ALL');
    setFromDate('');
    setToDate('');
    setSort('newest');
    setPage(1);
  };

  const hasActiveFilters =
    statusFilter !== 'ALL' ||
    typeFilter !== 'ALL' ||
    fromDate !== '' ||
    toDate !== '' ||
    searchInput.trim().length > 0;

  const totalPages = Math.max(meta.totalPages, 1);
  const firstOnPage = meta.total === 0 ? 0 : (page - 1) * perPage + 1;
  const lastOnPage = Math.min(page * perPage, meta.total);

  return (
    <>
      <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Drafts &amp; Posts
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
            Inspect rendered 4:5 slides, edit filters, and publish ready drafts to Instagram.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Grid / List View Switcher */}
          <div className="inline-flex items-center rounded-xl border border-stone-200 bg-white p-1 dark:border-white/10 dark:bg-white/5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              title="Grid view"
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'grid'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              title="List view"
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'list'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">List</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => loadPosts(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-stone-50 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <Link
            href="/create"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-orange-500 px-3.5 sm:px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-rose-500/20 hover:from-rose-700 hover:to-orange-600 transition-all"
          >
            <PlusCircle className="h-4 w-4" />
            New Post
          </Link>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="rounded-2xl border border-stone-200/90 bg-white dark:border-white/10 dark:bg-white/[0.03] p-3 sm:p-4 shadow-sm space-y-3 sm:space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2 w-full lg:flex-1 lg:max-w-md">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search captions or alt text..."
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

            <button
              type="button"
              onClick={() => setShowMobileFilters((v) => !v)}
              className={`sm:hidden inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors shrink-0 ${
                showMobileFilters || typeFilter !== 'ALL' || fromDate !== '' || toDate !== '' || sort !== 'newest'
                  ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-pink-500/30 dark:bg-pink-500/10 dark:text-pink-300'
                  : 'border-stone-200 bg-stone-50 text-slate-700 dark:border-white/10 dark:bg-black/20 dark:text-zinc-300'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
            </button>
          </div>

          {/* Format + Sort + Reset */}
          <div className={`${showMobileFilters ? 'grid' : 'hidden'} sm:flex sm:flex-wrap grid-cols-1 items-center gap-2`}>
            <div className="inline-flex w-full sm:w-auto items-center justify-between sm:justify-start gap-1 rounded-xl border border-stone-200 bg-stone-50 p-1 dark:border-white/10 dark:bg-black/20">
              {TYPE_OPTIONS.map((option) => {
                const active = typeFilter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleTypeChange(option.value)}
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

            <label className="inline-flex w-full sm:w-auto items-center justify-between sm:justify-start gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-2 sm:py-1.5 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-black/20 dark:text-zinc-300" title="Filters by Instagram publish date - drafts have no publish date">
              <span className="text-slate-400 dark:text-zinc-500">Published from</span>
              <input
                type="date"
                value={fromDate}
                max={toDate || undefined}
                onChange={(e) => handleFromDateChange(e.target.value)}
                className="cursor-pointer bg-transparent text-xs font-semibold text-slate-800 focus:outline-none [color-scheme:light] dark:text-white dark:[color-scheme:dark]"
              />
            </label>

            <label className="inline-flex w-full sm:w-auto items-center justify-between sm:justify-start gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-2 sm:py-1.5 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-black/20 dark:text-zinc-300" title="Filters by Instagram publish date - drafts have no publish date">
              <span className="text-slate-400 dark:text-zinc-500">to</span>
              <input
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(e) => handleToDateChange(e.target.value)}
                className="cursor-pointer bg-transparent text-xs font-semibold text-slate-800 focus:outline-none [color-scheme:light] dark:text-white dark:[color-scheme:dark]"
              />
            </label>

            <ModernSelect
              value={sort}
              ariaLabel="Sort posts"
              prefix="Sort"
              size="sm"
              searchable={false}
              align="right"
              onChange={(val) => handleSortChange(val as PostSort)}
              options={SORT_OPTIONS.map((option) => ({
                value: option.value,
                label: option.label,
              }))}
            />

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
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-stone-100 dark:border-white/5">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap w-full sm:w-auto">
            <span className="hidden sm:inline-flex mr-1 items-center gap-1 text-xs font-medium text-slate-500 dark:text-zinc-400">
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
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition-all ${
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
            {loading
              ? 'Loading posts...'
              : meta.total === 0
                ? 'No posts'
                : `Showing ${firstOnPage}-${lastOnPage} of ${meta.total} posts`}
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
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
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
      ) : viewMode === 'list' ? (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              variant="list"
              onView={setSelectedPost}
              onPublish={handlePublish}
              onRetry={handleRetry}
              onDelete={handleDelete}
              busyId={busyId}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              variant="grid"
              onView={setSelectedPost}
              onPublish={handlePublish}
              onRetry={handleRetry}
              onDelete={handleDelete}
              busyId={busyId}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && meta.total > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-stone-200/90 bg-white px-4 py-3 shadow-sm sm:flex-row dark:border-white/10 dark:bg-white/[0.03]">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-zinc-400">
            <span>Rows per page</span>
            <ModernSelect
              value={String(perPage)}
              ariaLabel="Rows per page"
              size="sm"
              searchable={false}
              buttonClassName="min-w-[74px]"
              onChange={(val) => handlePerPageChange(Number(val))}
              options={PER_PAGE_OPTIONS.map((n) => ({
                value: String(n),
                label: String(n),
              }))}
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span className="hidden sm:inline mr-1 text-xs font-medium text-slate-500 dark:text-zinc-400">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 text-slate-600 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/10"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {pageItems(page, totalPages).map((item, idx) =>
              item === 'gap' ? (
                <span key={`gap-${idx}`} className="px-1 text-xs text-slate-400">
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => setPage(item)}
                  aria-current={item === page ? 'page' : undefined}
                  className={`inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-semibold transition-colors ${
                    item === page
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'border border-stone-200 text-slate-600 hover:bg-stone-50 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/10'
                  }`}
                >
                  {item}
                </button>
              )
            )}
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 text-slate-600 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/10"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
      </div>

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
    </>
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
