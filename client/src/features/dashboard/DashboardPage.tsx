import { useMemo, useState } from 'react';
import {
  FilePlus2,
  FileSpreadsheet,
  IndianRupee,
  Landmark,
  Plus,
  Receipt,
  Search,
  TrendingUp,
  Upload,
  Wallet,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay';
import { DisclaimerBanner } from '@/components/shared/DisclaimerBanner';
import { FinancialHealthCard } from '@/components/shared/FinancialHealthCard';
import { KPICard } from '@/components/shared/KPICard';
import { RiskAlert } from '@/components/shared/RiskAlert';
import { Button } from '@/components/ui/Button';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable';
import { StatusBadge, getStatusTone } from '@/components/ui/StatusBadge';
import { Tabs } from '@/components/ui/Tabs';
import { useAppState } from '@/context/AppStateContext';
import type { TransactionItem } from '@/types/caflow';
import { formatDateIN } from '@/utils/formatters';
import { RevenueCashFlowChart } from './RevenueCashFlowChart';

export function DashboardPage() {
  const {
    activeBusiness,
    financialYear,
    dataset,
    persona,
    setQuickActionModal,
  } = useAppState();

  const [txnSearch, setTxnSearch] = useState('');
  const [txnTypeFilter, setTxnTypeFilter] = useState<string>('ALL');

  const kpiIcons = [
    <TrendingUp className="h-4 w-4" />,
    <IndianRupee className="h-4 w-4" />,
    <Landmark className="h-4 w-4" />,
    <Wallet className="h-4 w-4" />,
  ];

  const filteredTransactions = useMemo(() => {
    const q = txnSearch.trim().toLowerCase();
    return dataset.transactions.filter((t) => {
      const matchesType =
        txnTypeFilter === 'ALL'
          ? true
          : txnTypeFilter === 'FLAGGED'
          ? t.status === 'FLAGGED' || t.status === 'UNMATCHED' || t.status === 'OVERDUE'
          : t.type === txnTypeFilter;

      const matchesQuery =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.reference.toLowerCase().includes(q) ||
        t.party.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);

      return matchesType && matchesQuery;
    });
  }, [dataset.transactions, txnSearch, txnTypeFilter]);

  const txnColumns: DataTableColumn<TransactionItem>[] = [
    {
      key: 'id',
      header: 'Txn ID',
      sortValue: (row) => row.id,
      render: (row) => (
        <div>
          <div className="font-mono text-xs font-semibold text-[#0F172A]">{row.reference}</div>
          <div className="text-[11px] text-[#64748B]">{row.id}</div>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      sortValue: (row) => row.date,
      render: (row) => <span className="text-xs text-[#475569] whitespace-nowrap">{formatDateIN(row.date)}</span>,
    },
    {
      key: 'description',
      header: 'Description & Party',
      render: (row) => (
        <div className="min-w-[200px]">
          <div className="text-xs font-medium text-[#0F172A]">{row.party}</div>
          <div className="text-[11px] text-[#64748B] truncate max-w-[300px]">
            {row.description}
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      sortValue: (row) => row.category,
      render: (row) => <span className="text-xs text-[#475569]">{row.category}</span>,
    },
    {
      key: 'type',
      header: 'Type',
      sortValue: (row) => row.type,
      render: (row) => <StatusBadge label={row.type} tone="neutral" />,
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      sortValue: (row) => row.amountPaise,
      render: (row) => <CurrencyDisplay paise={row.amountPaise} />,
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (row) => row.status,
      render: (row) => (
        <StatusBadge label={row.status} tone={getStatusTone(row.status)} dot />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* A. Welcome Header */}
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#1E40AF]">
                Welcome back, {persona.name}
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-xs text-[#64748B]">{financialYear}</span>
              <StatusBadge label="Demo Data" tone="brand" />
            </div>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#0F172A]">
              {activeBusiness.name}
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              GSTIN {activeBusiness.gstin} · {activeBusiness.city}, {activeBusiness.state} · Last
              updated {activeBusiness.lastUpdated}
            </p>
          </div>

          {/* G. Quick Actions */}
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
              variant="secondary"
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
              Upload CSV
            </Button>
            <Link to="/accounting/reports">
              <Button
                variant="secondary"
                size="md"
                leftIcon={<FileSpreadsheet className="h-4 w-4" />}
              >
                View Reports
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* B. KPI Strip */}
      <section aria-label="Key financial metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
      </section>

      {/* C & D. Analytical Split: Revenue/Cash Flow Chart + Financial Health Score */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7 min-w-0">
          <RevenueCashFlowChart data={dataset.monthlyCashFlow} />
        </div>
        <div className="xl:col-span-5 min-w-0">
          <FinancialHealthCard
            health={dataset.healthScore}
            topRisks={dataset.riskFindings.filter(
              (r) => r.status !== 'RESOLVED' && r.status !== 'DISMISSED'
            )}
          />
        </div>
      </section>

      {/* E. Priority Risk Alerts */}
      <section className="space-y-3">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              Priority Risk Alerts & Exceptions
            </h2>
            <p className="text-xs text-[#64748B]">
              Cross-module findings surfaced from Accounting, Audit & Tax, and Advisory rules (Demo Data)
            </p>
          </div>
          <Link
            to="/audit/exceptions"
            className="text-xs font-medium text-[#1E40AF] hover:underline"
          >
            Open Audit & Exceptions Queue
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {dataset.riskFindings.map((finding) => (
            <RiskAlert key={finding.id} finding={finding} />
          ))}
        </div>
      </section>

      {/* F. Recent Transactions */}
      <section className="space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-[#1E40AF]" />
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">Recent Transactions</h2>
              <p className="text-xs text-[#64748B]">
                Live demo ledger feed across invoices, supplier bills, payouts, and bank entries
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={txnSearch}
                onChange={(e) => setTxnSearch(e.target.value)}
                placeholder="Filter by ref, party, category..."
                className="h-8 w-full sm:w-56 rounded-md border border-[#E2E8F0] bg-white pl-8 pr-3 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#1E40AF] focus:outline-none"
              />
            </div>

            <Tabs
              activeTab={txnTypeFilter}
              onChange={setTxnTypeFilter}
              tabs={[
                { id: 'ALL', label: 'All', count: dataset.transactions.length },
                { id: 'INVOICE', label: 'Invoices' },
                { id: 'PAYMENT', label: 'Payments' },
                { id: 'FLAGGED', label: 'Needs Attention' },
              ]}
            />
          </div>
        </div>

        <DataTable
          data={filteredTransactions}
          columns={txnColumns}
          keyExtractor={(row) => row.id}
          pageSize={6}
        />
      </section>

      <DisclaimerBanner variant="demo" />
    </div>
  );
}
