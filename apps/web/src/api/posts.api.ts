import api from './axios';
import type { ApiResponse, Post, UploadResponse, PaginationMeta } from '../types';

interface GetPostsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  type?: string;
}

export const postsApi = {
  /**
   * Upload a new post with file and metadata
   */
  async upload(
    file: File,
    metadata: {
      caption: string;
      hashtags: string[];
      altText?: string;
      action?: 'publish' | 'draft';
    },
    onProgress?: (progress: number) => void,
  ): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('caption', metadata.caption);
    formData.append('action', metadata.action || 'publish');

    if (metadata.altText) {
      formData.append('altText', metadata.altText);
    }

    metadata.hashtags.forEach((tag) => {
      formData.append('hashtags', tag);
    });

    const response = await api.post<ApiResponse<UploadResponse>>(
      '/posts/upload',
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (event) => {
          if (event.total && onProgress) {
            onProgress(Math.round((event.loaded * 100) / event.total));
          }
        },
      },
    );

    return response.data.data;
  },

  /**
   * Get paginated list of posts
   */
  async getAll(
    params: GetPostsParams = {},
  ): Promise<{ items: Post[]; meta: PaginationMeta }> {
    const response = await api.get<ApiResponse<Post[]>>('/posts', { params });
    return {
      items: response.data.data,
      meta: response.data.meta!,
    };
  },

  /**
   * Get a single post by ID
   */
  async getById(id: string): Promise<Post> {
    const response = await api.get<ApiResponse<Post>>(`/posts/${id}`);
    return response.data.data;
  },

  /**
   * Publish a post
   */
  async publish(id: string): Promise<{ message: string }> {
    const response = await api.post<ApiResponse<{ message: string }>>(
      `/posts/${id}/publish`,
    );
    return response.data.data;
  },

  /**
   * Retry a failed post
   */
  async retry(id: string): Promise<{ message: string }> {
    const response = await api.post<ApiResponse<{ message: string }>>(
      `/posts/${id}/retry`,
    );
    return response.data.data;
  },

  /**
   * Delete a post
   */
  async delete(id: string): Promise<{ message: string }> {
    const response = await api.delete<ApiResponse<{ message: string }>>(
      `/posts/${id}`,
    );
    return response.data.data;
  },
};
