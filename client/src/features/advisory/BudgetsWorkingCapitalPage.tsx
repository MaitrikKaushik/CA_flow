import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartContainer } from '@/components/shared/ChartContainer';
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay';
import { DisclaimerBanner } from '@/components/shared/DisclaimerBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable';
import { StatusBadge, getStatusTone } from '@/components/ui/StatusBadge';
import { useAppState } from '@/context/AppStateContext';
import type { BudgetCategoryItem } from '@/types/caflow';
import { formatChartTickINR, formatINR } from '@/utils/formatters';
import { computeWorkingCapitalSummary } from '@/utils/financialSelectors';

export function BudgetsWorkingCapitalPage() {
  const { dataset } = useAppState();
  const wc = computeWorkingCapitalSummary(dataset);

  const budgetChartData = dataset.budgets.map((b) => ({
    category: b.category.split(' ')[0],
    Budget: b.budgetPaise / 100,
    Actual: b.actualPaise / 100,
  }));

  const ageingChartData = dataset.ageingBuckets.map((a) => ({
    bucket: a.bucket,
    Receivables: a.receivablesPaise / 100,
    Payables: a.payablesPaise / 100,
  }));

  const budgetColumns: DataTableColumn<BudgetCategoryItem>[] = [
    {
      key: 'category',
      header: 'Expense Category',
      render: (r) => (
        <div>
          <div className="text-xs font-medium text-[#0F172A]">{r.category}</div>
          <div className="font-mono text-[11px] text-[#64748B]">Code {r.accountCode}</div>
        </div>
      ),
    },
    {
      key: 'budget',
      header: 'Nov Budget',
      align: 'right',
      render: (r) => <CurrencyDisplay paise={r.budgetPaise} />,
    },
    {
      key: 'actual',
      header: 'Nov Actual',
      align: 'right',
      render: (r) => <CurrencyDisplay paise={r.actualPaise} />,
    },
    {
      key: 'variance',
      header: 'Variance',
      align: 'right',
      render: (r) => {
        const diff = r.budgetPaise - r.actualPaise;
        return <CurrencyDisplay paise={diff} showPlusSign colorBySign />;
      },
    },
    {
      key: 'utilization',
      header: 'Utilization',
      align: 'right',
      render: (r) => {
        const pct = Math.round((r.actualPaise / r.budgetPaise) * 100);
        return (
          <span
            className={`tabular-nums text-xs font-semibold ${
              pct > 100 ? 'text-[#DC2626]' : pct >= 85 ? 'text-[#D97706]' : 'text-[#15803D]'
            }`}
          >
            {pct}%
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <StatusBadge label={r.status.replace('_', ' ')} tone={getStatusTone(r.status)} dot />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Budgets & Working Capital"
        description="Monthly expense budget variance, receivables/payables ageing, and liquidity metrics (Demo Data)"
        badge="Module C — Advisory"
      />

      {/* Working Capital KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs text-[#64748B]">Net Working Capital (Current Assets − Liab)</div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-[#0F172A]">
            {formatINR(wc.netWorkingCapitalPaise)}
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">
            Includes {formatINR(wc.totalReceivablesPaise)} in open AR
          </div>
        </div>
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs text-[#64748B]">Days Sales Outstanding (DSO)</div>
          <div
            className={`mt-1 text-xl font-semibold tabular-nums ${
              wc.dsoDays > 35 ? 'text-[#DC2626]' : 'text-[#15803D]'
            }`}
          >
            {wc.dsoDays} Days
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">Target benchmark: ≤ 35 days</div>
        </div>
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs text-[#64748B]">Days Payable Outstanding (DPO)</div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-[#0F172A]">
            {wc.dpoDays} Days
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">
            {wc.dpoDays < wc.dsoDays
              ? 'Paying suppliers faster than collecting'
              : 'Healthy supplier credit alignment'}
          </div>
        </div>
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs text-[#64748B]">
            {wc.overspentBudget ? `${wc.overspentBudget.category} Variance` : 'Budget Control'}
          </div>
          <div
            className={`mt-1 text-xl font-semibold tabular-nums ${
              wc.overspentBudget ? 'text-[#DC2626]' : 'text-[#15803D]'
            }`}
          >
            {wc.overspentBudget ? `+${wc.overspentBudget.overPct}% Over` : 'On Track'}
          </div>
          <div className="mt-1 text-[11px] text-[#64748B]">
            {wc.overspentBudget
              ? `${formatINR(wc.overspentBudget.actualPaise)} spent vs ${formatINR(wc.overspentBudget.budgetPaise)} budget`
              : 'All categories within Nov budget'}
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ChartContainer
          title="Budget vs Actual by Category (Nov 2026)"
          subtitle="Freight & Logistics exceeded monthly budget by ₹16,500"
          heightClass="h-72"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={budgetChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="category" tick={{ fill: '#64748B', fontSize: 12 }} />
              <YAxis tickFormatter={formatChartTickINR} tick={{ fill: '#64748B', fontSize: 11 }} width={56} />
              <Tooltip formatter={(val: number, name: string) => [formatINR(Math.round(val * 100)), name]} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Budget" fill="#94A3B8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Actual" fill="#1E40AF" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer
          title="Receivables vs Payables Ageing"
          subtitle="₹2,12,400 in customer receivables sits in 31–90 day overdue buckets"
          heightClass="h-72"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ageingChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="bucket" tick={{ fill: '#64748B', fontSize: 11 }} />
              <YAxis tickFormatter={formatChartTickINR} tick={{ fill: '#64748B', fontSize: 11 }} width={56} />
              <Tooltip formatter={(val: number, name: string) => [formatINR(Math.round(val * 100)), name]} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Receivables" fill="#D97706" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Payables" fill="#1E40AF" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>

      {/* Budget vs Actual Table */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold text-[#0F172A]">Nov 2026 Expense Budgets</h2>
        <DataTable
          data={dataset.budgets}
          columns={budgetColumns}
          keyExtractor={(r) => r.accountCode}
        />
      </section>

      <DisclaimerBanner variant="demo" />
    </div>
  );
}
