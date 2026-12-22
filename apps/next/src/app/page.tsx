'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  PlusCircle,
  RefreshCw,
  Sparkles,
  ArrowRight,
  X,
  LayoutGrid,
  Palette,
  Image as ImageIcon,
} from 'lucide-react';
import {
  deletePost,
  fetchDashboard,
  processPost,
  publishPost,
} from '@/lib/api-client';
import type { DashboardStats, Post } from '@/types';
import { StatsCard } from '@/components/ui/StatsCard';
import { useConfirm } from '@/components/ui/ConfirmModal';
import { PostCard } from '@/components/posts/PostCard';
import { PostDetailModal } from '@/components/posts/PostDetailModal';
import { COVER_STYLES } from '@/lib/studio/catalog';
import { BLOCK_REGISTRY } from '@/lib/studio/blocks';

const DEFAULT_STATS: DashboardStats['stats'] = {
  total: 0,
  published: 0,
  processing: 0,
  drafts: 0,
  failed: 0,
};

export default function DashboardPage() {
  const confirmDialog = useConfirm();
  const [stats, setStats] = useState<DashboardStats['stats']>(DEFAULT_STATS);
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadData = useCallback(async (isManual = false) => {
    try {
      if (isManual) setRefreshing(true);
      setError(null);
      const data = await fetchDashboard();
      const postsList = data.recentActivity ?? [];
      setStats(data.stats ?? DEFAULT_STATS);
      setRecentPosts(postsList);
      setSelectedPost((prev) =>
        prev
          ? postsList.find((p: Post) => p.id === prev.id) ?? prev
          : null
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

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
      await loadData();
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
      await loadData();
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
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete post');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div className="space-y-8">
      {/* Editorial Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-stone-200/90 bg-white dark:bg-white/[0.03] dark:border-white/10 p-6 sm:p-8 shadow-sm">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-gradient-to-br from-rose-100/70 via-amber-100/50 to-orange-100/40 dark:from-pink-500/10 dark:via-purple-500/10 dark:to-transparent blur-2xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 dark:border-pink-500/20 dark:bg-pink-500/10 px-3 py-1 text-xs font-semibold text-rose-700 dark:text-pink-300">
              <Sparkles className="h-3.5 w-3.5" />
              Editorial Instagram Studio
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Plan, review, and publish 4:5 carousel stories cleanly.
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed">
              Manage drafted PPTX decks and single infographics ready for publishing, inspect rendered 1080×1350 slides before going live, and track every post in one workspace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/studio"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-rose-500/20 hover:from-rose-700 hover:to-orange-600 transition-all"
            >
              <Sparkles className="h-4 w-4" />
              Open Template Studio
            </Link>

            <Link
              href="/templates"
              className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-stone-100 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10 transition-colors"
            >
              <LayoutGrid className="h-4 w-4 text-rose-600 dark:text-pink-400" />
              Browse Templates
            </Link>

            <Link
              href="/create"
              className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-stone-50 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10 transition-colors"
            >
              <PlusCircle className="h-4 w-4" />
              Upload Media
            </Link>

            {(stats.drafts ?? 0) > 0 && (
              <Link
                href="/posts?status=DRAFT"
                className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-stone-100 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10 transition-colors"
              >
                <FileText className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                Review Drafts ({stats.drafts})
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Studio Quick Launch Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/templates" className="glass-card rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <LayoutGrid className="w-5 h-5 text-rose-600 dark:text-pink-400" />
            <span className="text-[11px] font-bold text-slate-400">{BLOCK_REGISTRY.length} Blocks</span>
          </div>
          <div className="font-bold text-sm text-slate-900 dark:text-white">Block Templates</div>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Create &amp; manage custom block-based PPT &amp; infographic templates.
          </p>
        </Link>

        <Link href="/themes" className="glass-card rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <Palette className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span className="text-[11px] font-bold text-slate-400">90+ Themes</span>
          </div>
          <div className="font-bold text-sm text-slate-900 dark:text-white">Explore Themes &amp; BGs</div>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Preview backgrounds or upload custom brand themes &amp; logos.
          </p>
        </Link>

        <Link href="/covers" className="glass-card rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <ImageIcon className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <span className="text-[11px] font-bold text-slate-400">{COVER_STYLES.length} Covers</span>
          </div>
          <div className="font-bold text-sm text-slate-900 dark:text-white">Explore Covers</div>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Dynamic per-keyword covers &amp; custom cover uploads.
          </p>
        </Link>

        <Link href="/studio/builder" className="glass-card rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-[11px] font-bold text-slate-400">Drag &amp; Drop</span>
          </div>
          <div className="font-bold text-sm text-slate-900 dark:text-white">Block Builder</div>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Compose slides with variants, color looks &amp; live exports.
          </p>
        </Link>
      </section>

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

      {/* Metrics Row */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatsCard
          title="Total Posts"
          value={loading ? '—' : stats.total}
          icon={Layers}
          color="blue"
          subtitle="All decks & images"
          href="/posts"
        />
        <StatsCard
          title="Drafts Ready"
          value={loading ? '—' : stats.drafts}
          icon={FileText}
          color="amber"
          subtitle="Processed & queued"
          href="/posts?status=DRAFT"
        />
        <StatsCard
          title="Published"
          value={loading ? '—' : stats.published}
          icon={CheckCircle2}
          color="emerald"
          subtitle="Live on Instagram"
          href="/posts?status=PUBLISHED"
        />
        <StatsCard
          title="In Progress"
          value={loading ? '—' : stats.processing}
          icon={Clock}
          color="purple"
          subtitle="Converting or uploading"
          href="/posts?status=PROCESSING"
        />
        <StatsCard
          title="Failed"
          value={loading ? '—' : stats.failed}
          icon={AlertTriangle}
          color="pink"
          subtitle="Needs attention"
          href="/posts?status=FAILED"
        />
      </section>

      {/* Recent Posts Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Recent Drafts & Posts
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Latest 4:5 carousel slides and visual explainers in your library
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => loadData(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-stone-50 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10 transition-colors"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>

            <Link
              href="/posts"
              className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-stone-50 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10 transition-colors"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(4)].map((_, idx) => (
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
        ) : recentPosts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-stone-300 bg-white/80 dark:border-white/15 dark:bg-white/[0.02] px-6 py-14 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-slate-500 dark:bg-white/5 dark:text-zinc-400">
              <Layers className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <p className="text-base font-semibold text-slate-900 dark:text-white">
                No posts yet
              </p>
              <p className="text-sm text-slate-500 dark:text-zinc-400">
                Upload a PowerPoint deck or portrait image to create your first draft.
              </p>
            </div>
            <Link
              href="/create"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-zinc-200 transition-colors"
            >
              <PlusCircle className="h-4 w-4" />
              Create New Post
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {recentPosts.map((post) => (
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
      </section>
      </div>

      <PostDetailModal
        post={selectedPost}
        onClose={() => setSelectedPost(null)}
        onPublish={handlePublish}
        onRetry={handleRetry}
        onDelete={handleDelete}
        onUpdate={(updated) => {
          setSelectedPost(updated);
          setRecentPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        }}
      />
    </>
  );
}
