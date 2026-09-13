import api from './axios';
import type { ApiResponse, Settings } from '../types';

export const settingsApi = {
  async getSettings(): Promise<Settings> {
    const response = await api.get<ApiResponse<Settings>>('/settings');
    return response.data.data;
  },
};
