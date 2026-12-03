import { apiRequest } from './apiClient';

export class DashboardService {
  static async getSummary(businessId: string) {
    return apiRequest<{ kpis: any[]; healthScore: any }>(`/businesses/${businessId}/dashboard/summary`);
  }

  static async getPerformance(businessId: string) {
    return apiRequest<any[]>(`/businesses/${businessId}/dashboard/performance`);
  }

  static async getAlerts(businessId: string) {
    return apiRequest<any[]>(`/businesses/${businessId}/dashboard/alerts`);
  }
}
