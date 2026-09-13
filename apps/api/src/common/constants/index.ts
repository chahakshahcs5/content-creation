// ============================================
// Queue Names
// ============================================
export const QUEUE_NAMES = {
  PROCESSING: 'processing',
  PUBLISHING: 'publishing',
  RETRY: 'retry',
} as const;

// ============================================
// Job Names
// ============================================
export const JOB_NAMES = {
  PROCESS_FILE: 'process-file',
  PUBLISH_POST: 'publish-post',
  RETRY_PUBLISH: 'retry-publish',
} as const;

// ============================================
// File Types
// ============================================
export const SUPPORTED_IMAGE_MIMES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
] as const;

export const SUPPORTED_PPTX_MIMES = [
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
] as const;

export const SUPPORTED_MIMES = [
  ...SUPPORTED_IMAGE_MIMES,
  ...SUPPORTED_PPTX_MIMES,
] as const;

export const SUPPORTED_EXTENSIONS = [
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.pptx',
] as const;

// ============================================
// Image Processing
// ============================================
export const IMAGE_MAX_DIMENSION = 1080;
export const IMAGE_QUALITY = 85;
export const IMAGE_FORMAT = 'jpeg' as const;

// ============================================
// Post Statuses
// ============================================
export enum PostStatus {
  DRAFT = 'DRAFT',
  PROCESSING = 'PROCESSING',
  PROCESSED = 'PROCESSED',
  PUBLISHING = 'PUBLISHING',
  PUBLISHED = 'PUBLISHED',
  FAILED = 'FAILED',
}

export enum PostType {
  IMAGE = 'IMAGE',
  CAROUSEL = 'CAROUSEL',
}

export enum JobStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}
