import { useMemo } from 'react';
import {
  FilePlus2,
  FileSpreadsheet,
  IndianRupee,
  Landmark,
  Plus,
  Receipt,
  TrendingUp,
  Upload,
  Wallet,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay';
import { DisclaimerBanner } from '@/components/shared/DisclaimerBanner';
import { FinancialHealthCard } from '@/components/shared/FinancialHealthCard';
import { KPICard } from '@/components/shared/KPICard';
import { PageHelpDrawer } from '@/components/shared/PageHelpDrawer';
import { RiskAlert } from '@/components/shared/RiskAlert';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppState } from '@/context/AppStateContext';
import { RevenueCashFlowChart } from './RevenueCashFlowChart';

export function DashboardPage() {
  const {
    activeBusiness,
    financialYear,
    dataset,
    persona,
    setQuickActionModal,
  } = useAppState();

  const unresolvedFindings = useMemo(
    () => dataset.riskFindings.filter((r) => r.status !== 'RESOLVED' && r.status !== 'DISMISSED'),
    [dataset.riskFindings]
  );
  const priorityFindings = useMemo(
    () => unresolvedFindings.slice(0, 4),
    [unresolvedFindings]
  );

  const kpiIcons = [
    <TrendingUp className="h-4 w-4" />,
    <IndianRupee className="h-4 w-4" />,
    <Landmark className="h-4 w-4" />,
    <Wallet className="h-4 w-4" />,
  ];

  return (
    <div className="space-y-6">
      {/* A. Welcome & Executive Overview Header */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 lg:p-6 shadow-[0_1px_3px_rgba(23,50,79,0.03)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#178F86]">
                Welcome back, {persona.name}
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-xs font-medium text-[#64748B]">{financialYear}</span>
            </div>
            <h1 className="mt-1 text-xl lg:text-2xl font-bold tracking-tight text-[#17324F]">
              {activeBusiness.name}
            </h1>
            <p className="mt-0.5 text-xs text-[#64748B]">
              GSTIN {activeBusiness.gstin} · {activeBusiness.city}, {activeBusiness.state} · Books updated {activeBusiness.lastUpdated}
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="md"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => setQuickActionModal('add-transaction')}
            >
              Add Transaction
            </Button>
            <Button
              variant="teal"
              size="md"
              leftIcon={<FilePlus2 className="h-4 w-4" />}
              onClick={() => setQuickActionModal('create-invoice')}
            >
              Create Invoice
            </Button>
            <Button
              variant="secondary"
              size="md"
              leftIcon={<Upload className="h-4 w-4" />}
              onClick={() => setQuickActionModal('import-csv')}
            >
              Import CSV
            </Button>
            <Link to="/accounting/reports">
              <Button
                variant="secondary"
                size="md"
                leftIcon={<FileSpreadsheet className="h-4 w-4" />}
              >
                View Statements
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Contextual Page Guide */}
      <PageHelpDrawer
        title="Executive Financial Dashboard"
        purpose="Integrates real-time business liquidity, accrual operating performance, 5-pillar financial health diagnostics, and prioritized control exceptions."
        metrics={[
          { name: 'Total Revenue', desc: 'Accrual recognized sales for the active period (excl. GST).' },
          { name: 'Net Profit vs Operating Cash Flow', desc: 'Differentiates book earnings from collected liquid bank funds.' },
          { name: 'Financial Health Score', desc: 'Composite 0-100 score weighted across Cash, Margin, Receivables, Compliance, and Budgets.' },
        ]}
        steps={[
          'Review the 4 core financial KPIs and sparkline trends for period variations.',
          'Inspect the 5-pillar Health Score to identify underlying risk deductions.',
          'Review top priority risk alerts and navigate to Audit & Exceptions to take action.',
          'Scan recent transactions or import external bank statements via CSV.',
        ]}
        limitations="Operational financial workspace for Sharma Manufacturing and Nanda Retail. Figures recalculate dynamically based on user transactions and ledger entries."
      />

      {/* Reference Image 1 Layout: 3-Column Asymmetric Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left Column (~45% - lg:col-span-6 xl:col-span-5) */}
        <div className="lg:col-span-12 xl:col-span-5 space-y-6">
          {/* Main Financial Balance / Executive Pulse */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 lg:p-6 shadow-[0_1px_3px_rgba(23,50,79,0.03)] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Available Operating Liquidity
                </span>
                <div className="mt-1 text-3xl font-extrabold tracking-tight text-[#17324F]">
                  <CurrencyDisplay paise={dataset.kpis[2]?.amountPaise ?? 22800000} />
                </div>
              </div>
              <div className="h-10 w-10 rounded-xl bg-[#E7F6F5] border border-[#B5E7E3] flex items-center justify-center text-[#178F86]">
                <Landmark className="h-5 w-5" />
              </div>
            </div>

            <p className="text-xs text-[#64748B] leading-relaxed">
              Liquid bank & cash reserves across HDFC Current A/c (1010) and cash in hand. Represents <strong>18 days</strong> of operating overhead burn.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
              <div>
                <div className="text-[11px] text-[#64748B]">Accrued Net Profit</div>
                <div className="font-semibold text-[#17324F]">
                  <CurrencyDisplay paise={dataset.kpis[1]?.amountPaise ?? 30400000} />
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B]">Open Receivables (AR)</div>
                <div className="font-semibold text-[#D6A84B]">
                  <CurrencyDisplay paise={dataset.kpis[3]?.amountPaise ?? 34200000} />
                </div>
              </div>
            </div>
          </div>

          {/* Performance Chart */}
          <RevenueCashFlowChart data={dataset.monthlyCashFlow} />

          {/* Compact Recent Activity Feed */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_3px_rgba(23,50,79,0.03)] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="h-4 w-4 text-[#17324F]" />
                <h3 className="text-sm font-semibold text-[#17324F]">Recent Activity</h3>
              </div>
              <Link
                to="/accounting/transactions"
                className="text-xs font-medium text-[#178F86] hover:underline"
              >
                View all &rarr;
              </Link>
            </div>

            <div className="space-y-2 pt-1">
              {dataset.transactions.slice(0, 5).map((txn) => (
                <div
                  key={txn.id}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-[#F4F7FA] transition-colors text-xs"
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <div className="font-medium text-[#17324F] truncate">{txn.party}</div>
                    <div className="text-[11px] text-[#64748B] truncate">
                      {txn.reference} · {txn.category}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-semibold text-[#17324F]">
                      <CurrencyDisplay paise={txn.amountPaise} />
                    </div>
                    <StatusBadge label={txn.type} tone="neutral" className="mt-0.5 text-[10px] py-0 px-1.5" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Middle Column (~28% - lg:col-span-6 xl:col-span-4) */}
        <div className="lg:col-span-6 xl:col-span-4 space-y-6">
          {/* Key Metric Cards */}
          <div className="space-y-4">
            {dataset.kpis.map((kpi, idx) => {
              const sparkline =
                idx === 0
                  ? dataset.monthlyCashFlow.map((m) => m.revenuePaise)
                  : idx === 1
                  ? dataset.monthlyCashFlow.map((m) => m.revenuePaise - m.expensesPaise)
                  : idx === 2
                  ? dataset.monthlyCashFlow.map((m) => m.cashFlowPaise)
                  : undefined;
              return <KPICard key={kpi.id} metric={kpi} icon={kpiIcons[idx]} sparkline={sparkline} />;
            })}
          </div>

          {/* Financial Health Gauge Card */}
          <FinancialHealthCard
            health={dataset.healthScore}
            topRisks={dataset.riskFindings.filter(
              (r) => r.status !== 'RESOLVED' && r.status !== 'DISMISSED'
            )}
            compact
          />
        </div>

        {/* Right Column (~27% - lg:col-span-6 xl:col-span-3) */}
        <div className="lg:col-span-6 xl:col-span-3 space-y-6">
          {/* Financial Intelligence Diagnosis Banner */}
          <div className="rounded-xl border border-[#C3D8E8] bg-[#DCE8F2]/60 p-5 shadow-[0_1px_3px_rgba(23,50,79,0.03)] space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#17324F]">
              <TrendingUp className="h-4 w-4 text-[#178F86]" />
              <span>Financial Intelligence</span>
            </div>
            <p className="text-xs font-medium text-[#17324F] leading-snug">
              Your business is profitable (18.8% margin), but delayed customer collections (₹2.12L) are reducing available liquid bank cash.
            </p>
            <div className="pt-2">
              <Link
                to="/advisory/health"
                className="text-xs font-semibold text-[#178F86] hover:underline"
              >
                Inspect full diagnosis &rarr;
              </Link>
            </div>
          </div>

          {/* Action Required: Priority Attention Queue */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-[#17324F]">Action Required</h3>
                {unresolvedFindings.length > 0 && (
                  <span className="rounded-full bg-red-50 border border-red-200 px-2 py-0.2 text-[10px] font-semibold text-[#DC2626]">
                    {unresolvedFindings.length}
                  </span>
                )}
              </div>
              <Link
                to="/audit/exceptions"
                className="text-xs font-medium text-[#17324F] hover:text-[#178F86] hover:underline"
              >
                View all &rarr;
              </Link>
            </div>

            <div className="space-y-3">
              {priorityFindings.map((finding) => (
                <RiskAlert key={finding.id} finding={finding} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <DisclaimerBanner variant="regulatory" />
    </div>
  );
}
