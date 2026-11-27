import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { AppStateProvider } from '@/context/AppStateContext';
import { ChartOfAccountsLedgerPage } from '@/features/accounting/ChartOfAccountsLedgerPage';
import { FinancialStatementsPage } from '@/features/accounting/FinancialStatementsPage';
import { TransactionsInvoicesPage } from '@/features/accounting/TransactionsInvoicesPage';
import { AiAdvisorPage } from '@/features/advisor/AiAdvisorPage';
import { BudgetsWorkingCapitalPage } from '@/features/advisory/BudgetsWorkingCapitalPage';
import { ForecastScenariosPage } from '@/features/advisory/ForecastScenariosPage';
import { HealthRiskEnginePage } from '@/features/advisory/HealthRiskEnginePage';
import { AuditExceptionsPage } from '@/features/audit/AuditExceptionsPage';
import { AuditTrailPage } from '@/features/audit/AuditTrailPage';
import { BankReconciliationPage } from '@/features/audit/BankReconciliationPage';
import { GstCompliancePage } from '@/features/audit/GstCompliancePage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { BusinessProfilePage } from '@/features/settings/BusinessProfilePage';
import { HelpCenterPage } from '@/features/help/HelpCenterPage';

export function App() {
  return (
    <BrowserRouter>
      <AppStateProvider>
        <AppLayout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/accounting/transactions" element={<TransactionsInvoicesPage />} />
            <Route path="/accounting/ledger" element={<ChartOfAccountsLedgerPage />} />
            <Route path="/accounting/reports" element={<FinancialStatementsPage />} />
            <Route path="/audit/exceptions" element={<AuditExceptionsPage />} />
            <Route path="/audit/bank-reconciliation" element={<BankReconciliationPage />} />
            <Route path="/audit/gst" element={<GstCompliancePage />} />
            <Route path="/audit/trail" element={<AuditTrailPage />} />
            <Route path="/advisory/health" element={<HealthRiskEnginePage />} />
            <Route path="/advisory/budgets" element={<BudgetsWorkingCapitalPage />} />
            <Route path="/advisory/scenarios" element={<ForecastScenariosPage />} />
            <Route path="/advisor" element={<AiAdvisorPage />} />
            <Route path="/settings" element={<BusinessProfilePage />} />
            <Route path="/help" element={<HelpCenterPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </AppStateProvider>
    </BrowserRouter>
  );
}

export default App;
