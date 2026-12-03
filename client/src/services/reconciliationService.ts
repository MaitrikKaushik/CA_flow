import { apiRequest } from './apiClient';

export class ReconciliationService {
  static async listBankTransactions(businessId: string) {
    return apiRequest<any>(`/businesses/${businessId}/reconciliation/bank`);
  }

  static async toggleBankMatch(businessId: string, itemId: string) {
    return apiRequest(`/businesses/${businessId}/reconciliation/bank/toggle-match`, {
      method: 'POST',
      body: JSON.stringify({ itemId }),
    });
  }

  static async getGstReconciliation(businessId: string) {
    return apiRequest<any>(`/businesses/${businessId}/reconciliation/gst`);
  }

  static async updateException(businessId: string, exceptionId: string, data: { status: string; evidenceNote?: string }) {
    return apiRequest(`/businesses/${businessId}/compliance/exceptions/${exceptionId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }
}
