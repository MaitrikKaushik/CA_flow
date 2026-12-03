import { apiRequest } from './apiClient';

export class TransactionService {
  static async list(businessId: string, query: { search?: string; type?: string; status?: string } = {}) {
    const params = new URLSearchParams();
    if (query.search) params.set('search', query.search);
    if (query.type && query.type !== 'ALL') params.set('type', query.type);
    if (query.status && query.status !== 'ALL') params.set('status', query.status);

    const qs = params.toString() ? `?${params.toString()}` : '';
    return apiRequest<any[]>(`/businesses/${businessId}/transactions${qs}`);
  }

  static async create(businessId: string, txn: any) {
    return apiRequest(`/businesses/${businessId}/transactions`, {
      method: 'POST',
      body: JSON.stringify(txn),
    });
  }

  static async importCsv(businessId: string, rows: any[]) {
    return apiRequest(`/businesses/${businessId}/transactions/import`, {
      method: 'POST',
      body: JSON.stringify({ rows }),
    });
  }
}
