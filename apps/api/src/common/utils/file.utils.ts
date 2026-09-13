import { extname } from 'path';
import { SUPPORTED_IMAGE_MIMES, SUPPORTED_PPTX_MIMES } from '../constants';

/**
 * Determine if a MIME type is a supported image format
 */
export function isImageMime(mimeType: string): boolean {
  return (SUPPORTED_IMAGE_MIMES as readonly string[]).includes(mimeType);
}

/**
 * Determine if a MIME type is a PPTX format
 */
export function isPptxMime(mimeType: string): boolean {
  return (SUPPORTED_PPTX_MIMES as readonly string[]).includes(mimeType);
}

/**
 * Get a safe filename from original name
 */
export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_{2,}/g, '_')
    .toLowerCase();
}

/**
 * Generate a unique filename with timestamp
 */
export function generateUniqueFilename(originalName: string): string {
  const ext = extname(originalName);
  const name = originalName.replace(ext, '');
  const sanitized = sanitizeFilename(name);
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${sanitized}_${timestamp}_${random}${ext}`;
}

/**
 * Get file extension from MIME type
 */
export function getExtensionFromMime(mimeType: string): string {
  const mimeToExt: Record<string, string> = {
    'image/png': '.png',
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/webp': '.webp',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
  };
  return mimeToExt[mimeType] || '';
}

/**
 * Format bytes to human readable
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}
