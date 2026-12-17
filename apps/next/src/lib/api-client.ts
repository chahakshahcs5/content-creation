import { Post, DashboardStats, SystemStatus, SourceItem } from '../types';

export async function fetchDashboard(): Promise<DashboardStats> {
  const res = await fetch('/api/dashboard');
  if (!res.ok) throw new Error('Failed to fetch dashboard data');
  return res.json();
}

export type PostSort = 'newest' | 'oldest' | 'updated' | 'published';

export interface PostsQuery {
  status?: string;
  type?: string;
  search?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
  sort?: PostSort;
}

export interface PostsMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  sort?: string;
}

export interface PostsResponse {
  items: Post[];
  meta: PostsMeta;
}

export async function fetchPosts(params?: PostsQuery): Promise<PostsResponse> {
  const query = new URLSearchParams();
  if (params?.status) query.set('status', params.status);
  if (params?.type) query.set('type', params.type);
  if (params?.search) query.set('search', params.search);
  if (params?.from) query.set('from', params.from);
  if (params?.to) query.set('to', params.to);
  if (params?.page) query.set('page', String(params.page));
  if (params?.limit) query.set('limit', String(params.limit));
  if (params?.sort) query.set('sort', params.sort);

  const res = await fetch(`/api/posts?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch posts');
  const data = await res.json();
  return {
    items: data.items || [],
    meta: data.meta || { total: 0, page: 1, limit: params?.limit ?? 50, totalPages: 0 },
  };
}

export async function fetchPost(id: string): Promise<Post> {
  const res = await fetch(`/api/posts/${id}`);
  if (!res.ok) throw new Error('Failed to fetch post');
  return res.json();
}

export interface CreatePostPayload {
  storagePath?: string;
  filePath?: string;
  fileName: string;
  mimeType?: string;
  caption?: string;
  hashtags?: string[];
  sources?: SourceItem[];
  altText?: string | null;
  action?: 'publish' | 'process' | 'draft';
}

export interface UpdatePostPayload {
  caption?: string;
  hashtags?: string[];
  source_items?: SourceItem[];
  altText?: string | null;
}

export async function createPost(
  payload: CreatePostPayload | FormData
): Promise<{ id: string; status: string; instagramUrl?: string }> {
  const isFormData = payload instanceof FormData;
  const res = await fetch('/api/posts', {
    method: 'POST',
    headers: isFormData ? undefined : { 'Content-Type': 'application/json' },
    body: isFormData ? payload : JSON.stringify(payload),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to create post');
  }
  return res.json();
}

export async function publishPost(id: string): Promise<any> {
  const res = await fetch(`/api/posts/${id}/publish`, {
    method: 'POST',
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to publish post');
  }
  return res.json();
}

export async function processPost(id: string): Promise<any> {
  const res = await fetch(`/api/posts/${id}/process`, {
    method: 'POST',
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to process post');
  }
  return res.json();
}

export async function updatePost(id: string, payload: UpdatePostPayload): Promise<Post> {
  const res = await fetch(`/api/posts/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to update post');
  }
  return res.json();
}

export async function syncPostCaption(id: string): Promise<{
  success: boolean;
  post_id: string;
  status: string;
  media_id: string;
  synced_version: number;
}> {
  const res = await fetch(`/api/posts/${id}/sync`, {
    method: 'POST',
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to sync caption to Instagram');
  }
  return res.json();
}

export async function deletePost(id: string): Promise<void> {
  const res = await fetch(`/api/posts/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete post');
}

export async function fetchStatus(): Promise<SystemStatus> {
  const res = await fetch('/api/status');
  if (!res.ok) throw new Error('Failed to fetch system status');
  return res.json();
}
