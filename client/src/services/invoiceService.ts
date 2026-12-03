import { apiRequest } from './apiClient';

export class InvoiceService {
  static async list(businessId: string, query: { status?: string; search?: string } = {}) {
    const params = new URLSearchParams();
    if (query.status && query.status !== 'ALL') params.set('status', query.status);
    if (query.search) params.set('search', query.search);

    const qs = params.toString() ? `?${params.toString()}` : '';
    return apiRequest<any[]>(`/businesses/${businessId}/invoices${qs}`);
  }

  static async create(businessId: string, invoice: any) {
    return apiRequest(`/businesses/${businessId}/invoices`, {
      method: 'POST',
      body: JSON.stringify(invoice),
    });
  }

  static async recordPayment(businessId: string, invoiceId: string, paymentData: any) {
    return apiRequest(`/businesses/${businessId}/invoices/${invoiceId}/payments`, {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });
  }
}
