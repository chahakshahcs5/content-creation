export type PostType = 'IMAGE' | 'CAROUSEL';

export type PostStatus =
  | 'DRAFT'
  | 'PROCESSING'
  | 'PROCESSED'
  | 'PUBLISHING'
  | 'PUBLISHED'
  | 'FAILED';

export type JobStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

/** A structured source: citation/title plus an optional link. */
export interface SourceItem {
  title: string;
  url?: string | null;
}

export interface Media {
  id: string;
  post_id: string;
  original_path: string;
  processed_path: string | null;
  original_url: string;
  processed_url: string | null;
  order: number;
  mime_type: string;
  width: number | null;
  height: number | null;
  created_at?: string;
}

export interface ProcessingJob {
  id: string;
  post_id: string;
  status: JobStatus;
  started_at: string | null;
  completed_at: string | null;
  error: string | null;
  created_at?: string;
}

export interface Post {
  id: string;
  type: PostType;
  status: PostStatus;
  caption: string;
  hashtags: string[];
  /** Legacy flat citations, kept in sync for older consumers. */
  sources?: string[];
  /** Structured sources - the canonical field for the app UI. */
  source_items?: SourceItem[];
  alt_text: string | null;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  instagram_post_id: string | null;
  instagram_url: string | null;
  version?: number;
  synced_version?: number;
  last_synced_at?: string | null;
  media: Media[];
  processing_jobs?: ProcessingJob[];
}

export interface DashboardStats {
  stats: {
    total: number;
    published: number;
    failed: number;
    drafts: number;
    processing: number;
  };
  recentActivity: Post[];
}

export interface SystemStatus {
  supabaseConnected: boolean;
  pythonApiConnected: boolean;
  instagramConnected: boolean;
  instagramUsername?: string;
}
