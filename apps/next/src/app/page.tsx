'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { StatsCard } from '../components/StatsCard';
import { PostCard } from '../components/PostCard';
import { PostDetailModal } from '../components/PostDetailModal';
import { fetchDashboard, publishPost, deletePost } from '../lib/api-client';
import { DashboardStats, Post } from '../types';
import {
  FileText,
  CheckCircle2,
  AlertCircle,
  Clock,
  Send,
  PlusCircle,
  ArrowRight,
  Sparkles,
  Layers,
  Instagram,
} from 'lucide-react';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  const loadData = () => {
    setLoading(true);
    fetchDashboard()
      .then(setData)
      .catch((err) => console.error('Dashboard load error:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePublish = async (id: string) => {
    try {
      await publishPost(id);
      loadData();
    } catch (err: any) {
      alert(`Publish failed: ${err.message}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this post?')) return;
    try {
      await deletePost(id);
      loadData();
    } catch (err: any) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Hero Welcome Banner */}
      <div className="relative rounded-3xl p-8 overflow-hidden glass-panel border border-white/10 shadow-2xl">
        <div className="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-gradient-to-br from-pink-500/20 via-purple-500/20 to-transparent blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-pink-500/10 text-pink-400 border border-pink-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Automated Watermark Removal & Slide Publishing</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Create, Process & Publish to Instagram
            </h1>
            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
              Upload images or PPTX/PDF slide decks. Watermarks are cleanly erased, slides are
              extracted, and your post is published directly to your Instagram profile in one request.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/create"
              className="flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 shadow-xl shadow-pink-500/25 hover:shadow-pink-500/40 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <PlusCircle className="w-5 h-5" />
              <span>Create New Post</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatsCard
          title="Total Posts"
          value={loading ? '...' : data?.stats.total ?? 0}
          icon={FileText}
          color="pink"
        />
        <StatsCard
          title="Published"
          value={loading ? '...' : data?.stats.published ?? 0}
          icon={CheckCircle2}
          color="emerald"
        />
        <StatsCard
          title="In Progress"
          value={loading ? '...' : data?.stats.processing ?? 0}
          icon={Send}
          color="purple"
        />
        <StatsCard
          title="Drafts"
          value={loading ? '...' : data?.stats.drafts ?? 0}
          icon={Clock}
          color="blue"
        />
        <StatsCard
          title="Failed"
          value={loading ? '...' : data?.stats.failed ?? 0}
          icon={AlertCircle}
          color="amber"
        />
      </div>

      {/* Recent Posts Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Recent Activity</h2>
            <p className="text-xs text-zinc-400">Your latest uploads and publications</p>
          </div>
          <Link
            href="/posts"
            className="flex items-center gap-1.5 text-xs font-semibold text-pink-400 hover:text-pink-300 transition-colors"
          >
            <span>View All Posts</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-72 rounded-2xl glass-card animate-pulse" />
            ))}
          </div>
        ) : data?.recentActivity && data.recentActivity.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {data.recentActivity.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onView={setSelectedPost}
                onPublish={handlePublish}
                onDelete={handleDelete}
              />
            ))}
          </div>
        ) : (
          <div className="p-12 text-center rounded-3xl glass-panel border border-white/5 space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center text-zinc-600">
              <Layers className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-zinc-300">No Posts Yet</h3>
              <p className="text-xs text-zinc-500 max-w-sm mx-auto mt-1">
                Upload your first image or PPTX presentation to start publishing to Instagram.
              </p>
            </div>
            <Link
              href="/create"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-pink-500 hover:bg-pink-600 transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Post</span>
            </Link>
          </div>
        )}
      </div>

      {/* Post Detail Modal */}
      <PostDetailModal
        post={selectedPost}
        onClose={() => setSelectedPost(null)}
        onPublish={handlePublish}
        onDelete={handleDelete}
      />
    </div>
  );
}
