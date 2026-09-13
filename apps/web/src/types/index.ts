// ============================================
// Post Types
// ============================================

export type PostType = 'IMAGE' | 'CAROUSEL';

export type PostStatus =
  | 'DRAFT'
  | 'PROCESSING'
  | 'PROCESSED'
  | 'PUBLISHING'
  | 'PUBLISHED'
  | 'FAILED';

export type JobStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface Media {
  id: string;
  postId: string;
  originalPath: string;
  processedPath: string | null;
  originalUrl: string;
  processedUrl: string | null;
  order: number;
  mimeType: string;
  width: number | null;
  height: number | null;
}

export interface ProcessingJob {
  id: string;
  postId: string;
  status: JobStatus;
  startedAt: string | null;
  completedAt: string | null;
  error: string | null;
}

export interface Post {
  id: string;
  type: PostType;
  status: PostStatus;
  caption: string;
  hashtags: string[];
  altText: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  instagramPostId: string | null;
  instagramUrl: string | null;
  media: Media[];
  processingJobs?: ProcessingJob[];
  _count?: {
    media: number;
  };
}

// ============================================
// Dashboard Types
// ============================================

export interface DashboardStats {
  stats: {
    total: number;
    published: number;
    failed: number;
    drafts: number;
    processing: number;
  };
  recentActivity: RecentActivity[];
}

export interface RecentActivity {
  id: string;
  type: PostType;
  status: PostStatus;
  caption: string;
  createdAt: string;
  publishedAt: string | null;
  instagramUrl: string | null;
  mediaCount: number;
}

// ============================================
// Settings Types
// ============================================

export interface Settings {
  instagram: {
    connected: boolean;
    platform: string;
    username: string;
  };
  storage: {
    type: string;
    path: string;
  };
  processing: {
    libreOfficePath: string;
    maxFileSize: number;
  };
  application: {
    port: number;
    environment: string;
    corsOrigin: string;
  };
}

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: PaginationMeta;
  timestamp: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UploadResponse {
  postId: string;
  status: string;
}
