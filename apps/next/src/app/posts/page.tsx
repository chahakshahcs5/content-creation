'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { PostCard } from '../../components/PostCard';
import { PostDetailModal } from '../../components/PostDetailModal';
import { fetchPosts, publishPost, deletePost, processPost } from '../../lib/api-client';
import { Post, PostStatus } from '../../types';
import { Search, PlusCircle, Layers, Filter } from 'lucide-react';

const STATUS_FILTERS: { label: string; value: string }[] = [
  { label: 'All Status', value: 'ALL' },
  { label: 'Published', value: 'PUBLISHED' },
  { label: 'Processing', value: 'PROCESSING' },
  { label: 'Processed', value: 'PROCESSED' },
  { label: 'Drafts', value: 'DRAFT' },
  { label: 'Failed', value: 'FAILED' },
];

const TYPE_FILTERS: { label: string; value: string }[] = [
  { label: 'All Formats', value: 'ALL' },
  { label: 'Single Image', value: 'IMAGE' },
  { label: 'Carousel Deck', value: 'CAROUSEL' },
];

export default function PostsHistoryPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const loadPosts = () => {
    setLoading(true);
    fetchPosts({
      status: selectedStatus !== 'ALL' ? selectedStatus : undefined,
      type: selectedType !== 'ALL' ? selectedType : undefined,
      search: searchQuery || undefined,
    })
      .then(setPosts)
      .catch((err) => console.error('Load posts error:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPosts();
  }, [selectedStatus, selectedType]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadPosts();
  };

  const handlePublish = async (id: string) => {
    try {
      await publishPost(id);
      loadPosts();
    } catch (err: any) {
      alert(`Publish failed: ${err.message}`);
    }
  };

  const handleRetry = async (id: string) => {
    try {
      await processPost(id);
      loadPosts();
    } catch (err: any) {
      alert(`Retry failed: ${err.message}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this post and its media?')) return;
    try {
      await deletePost(id);
      loadPosts();
    } catch (err: any) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Post History</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Browse, manage, inspect slides, and re-publish your Instagram content.
          </p>
        </div>

        <Link
          href="/create"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 shadow-md shadow-pink-500/20 transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Post</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-white/5 space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="w-full md:w-80 relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search captions or hashtags..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-zinc-900/80 border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-pink-500/50"
            />
          </form>

          {/* Type Filter */}
          <div className="w-full md:w-auto flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {TYPE_FILTERS.map((t) => (
              <button
                key={t.value}
                onClick={() => setSelectedType(t.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedType === t.value
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                    : 'bg-zinc-900/60 text-zinc-400 hover:text-zinc-200 border border-white/5'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 border-t border-white/5 pt-3">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s.value}
              onClick={() => setSelectedStatus(s.value)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedStatus === s.value
                  ? 'bg-pink-500 text-white shadow-md shadow-pink-500/20'
                  : 'bg-zinc-900/40 text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Posts Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-80 rounded-2xl glass-card animate-pulse" />
          ))}
        </div>
      ) : posts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onView={setSelectedPost}
              onPublish={handlePublish}
              onRetry={handleRetry}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <div className="p-16 text-center rounded-3xl glass-panel border border-white/5 space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center text-zinc-600">
            <Layers className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-zinc-300">No matching posts found</h3>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto mt-1">
              Try adjusting your status or search filters, or create a new post.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedStatus('ALL');
              setSelectedType('ALL');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-pink-400 bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/20 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Slide Carousel Inspection Modal */}
      <PostDetailModal
        post={selectedPost}
        onClose={() => setSelectedPost(null)}
        onPublish={handlePublish}
        onRetry={handleRetry}
        onDelete={handleDelete}
      />
    </div>
  );
}
