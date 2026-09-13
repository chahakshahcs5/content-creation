import api from './axios';
import type { ApiResponse, DashboardStats } from '../types';

export const dashboardApi = {
  async getStats(): Promise<DashboardStats> {
    const response = await api.get<ApiResponse<DashboardStats>>('/dashboard');
    return response.data.data;
  },
};
