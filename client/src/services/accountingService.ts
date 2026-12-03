import { apiRequest } from './apiClient';

export class AccountingService {
  static async getChartOfAccounts(businessId: string) {
    return apiRequest<any[]>(`/businesses/${businessId}/accounting/accounts`);
  }

  static async listJournalEntries(businessId: string) {
    return apiRequest<any[]>(`/businesses/${businessId}/accounting/journal-entries`);
  }

  static async getProfitLoss(businessId: string) {
    return apiRequest<any[]>(`/businesses/${businessId}/accounting/reports/profit-loss`);
  }

  static async getBalanceSheet(businessId: string) {
    return apiRequest<{ assets: any[]; liabilitiesEquity: any[] }>(`/businesses/${businessId}/accounting/reports/balance-sheet`);
  }

  static async getCashFlow(businessId: string) {
    return apiRequest<any[]>(`/businesses/${businessId}/accounting/reports/cash-flow`);
  }
}
