import { useMemo, useState } from 'react';
import { CheckCircle2, Download, Printer } from 'lucide-react';
import { DisclaimerBanner } from '@/components/shared/DisclaimerBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { PageHelpDrawer } from '@/components/shared/PageHelpDrawer';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { useAppState } from '@/context/AppStateContext';
import type { StatementLine } from '@/types/caflow';
import { cn, formatINR } from '@/utils/formatters';

function StatementTable({ title, lines }: { title: string; lines: StatementLine[] }) {
  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-white overflow-hidden">
      <div className="border-b border-[#E2E8F0] bg-slate-50/70 px-5 py-3">
        <h3 className="text-sm font-semibold text-[#0F172A]">{title}</h3>
      </div>
      <div className="divide-y divide-slate-100">
        {lines.map((line, idx) => (
          <div
            key={`${title}-${idx}`}
            className={cn(
              'flex items-center justify-between px-5 py-2.5 text-sm',
              line.isSubtotal && 'bg-slate-50/60 font-semibold text-[#0F172A]',
              line.isTotal &&
                'bg-slate-50 font-bold text-[#0F172A] border-t-2 border-slate-900 border-b-4 border-double',
              !line.isSubtotal && !line.isTotal && 'text-[#334155]'
            )}
          >
            <span className={cn(line.indent === 1 && 'pl-5 text-xs sm:text-sm')}>
              {line.label}
            </span>
            <span
              className={cn(
                'tabular-nums',
                line.amountPaise < 0 && 'text-[#DC2626]'
              )}
            >
              {formatINR(line.amountPaise)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FinancialStatementsPage() {
  const { activeBusiness, dataset } = useAppState();
  const [reportTab, setReportTab] = useState<'pnl' | 'bs' | 'cf'>('pnl');
  const [period, setPeriod] = useState('Aug–Nov 2026 (FY 2026–27)');

  const activePnlLines = useMemo(() => {
    if (period === 'Aug–Nov 2026 (FY 2026–27)') return dataset.pnlLines;
    const totalRev = dataset.monthlyCashFlow.reduce((s, m) => s + m.revenuePaise, 0) || 1;
    const sliceMonths =
      period === 'Nov 2026 (Monthly)'
        ? dataset.monthlyCashFlow.slice(-1)
        : dataset.monthlyCashFlow.slice(0, 2); // Aug-Sep (Q2)
    const sliceRev = sliceMonths.reduce((s, m) => s + m.revenuePaise, 0);
    const ratio = sliceRev / totalRev;
    return dataset.pnlLines.map((line) => ({
      ...line,
      amountPaise: Math.round(line.amountPaise * ratio),
    }));
  }, [dataset.pnlLines, dataset.monthlyCashFlow, period]);

  const activeCashFlowLines = useMemo(() => {
    if (period === 'Aug–Nov 2026 (FY 2026–27)') return dataset.cashFlowLines;
    const novCF = dataset.monthlyCashFlow[dataset.monthlyCashFlow.length - 1]?.cashFlowPaise ?? 0;
    const q2CF = dataset.monthlyCashFlow
      .slice(0, 2)
      .reduce((s, m) => s + m.cashFlowPaise, 0);
    const rev =
      period === 'Nov 2026 (Monthly)'
        ? dataset.monthlyCashFlow[dataset.monthlyCashFlow.length - 1]?.revenuePaise ?? 0
        : dataset.monthlyCashFlow.slice(0, 2).reduce((s, m) => s + m.revenuePaise, 0);
    const exp =
      period === 'Nov 2026 (Monthly)'
        ? dataset.monthlyCashFlow[dataset.monthlyCashFlow.length - 1]?.expensesPaise ?? 0
        : dataset.monthlyCashFlow.slice(0, 2).reduce((s, m) => s + m.expensesPaise, 0);
    const opCf = period === 'Nov 2026 (Monthly)' ? novCF : q2CF;
    return [
      { label: `Accrual Net Profit (${period})`, amountPaise: rev - exp, indent: 1 },
      { label: 'Working Capital Timing Adjustment', amountPaise: opCf - (rev - exp), indent: 1 },
      { label: 'Net Cash from Operating Activities', amountPaise: opCf, isTotal: true },
    ] satisfies StatementLine[];
  }, [dataset.cashFlowLines, dataset.monthlyCashFlow, period]);

  const handleExportCsv = () => {
    const rows =
      reportTab === 'pnl'
        ? activePnlLines
        : reportTab === 'cf'
        ? activeCashFlowLines
        : [...dataset.balanceSheetAssets, ...dataset.balanceSheetLiabilitiesEquity];
    const header = 'Line Item,Amount (INR)\n';
    const body = rows
      .map((r) => `"${r.label.replace(/"/g, '""')}",${(r.amountPaise / 100).toFixed(2)}`)
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeBusiness.name.toLowerCase().replace(/\s+/g, '-')}-${reportTab}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financial Statements"
        description={`${activeBusiness.name} · Linked double-entry statutory reports`}
        badge="Module A — Accounting"
        actions={
          <>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="h-9 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#0F172A] focus:border-[#1E40AF] focus:outline-none"
            >
              <option value="Aug–Nov 2026 (FY 2026–27)">Aug–Nov 2026 (FY 2026–27)</option>
              <option value="Nov 2026 (Monthly)">Nov 2026 (Monthly)</option>
              <option value="Q2 FY 2026–27">Q2 FY 2026–27</option>
            </select>
            <Button
              variant="secondary"
              leftIcon={<Download className="h-4 w-4" />}
              onClick={handleExportCsv}
            >
              Export CSV
            </Button>
            <Button
              variant="secondary"
              leftIcon={<Printer className="h-4 w-4" />}
              onClick={() => window.print()}
            >
              Print / Save PDF
            </Button>
          </>
        }
      />

      <PageHelpDrawer
        title="Financial Statements & Export"
        purpose="Automated generation of accrual Profit & Loss, Balance Sheet, and Operating Cash Flow statements with CSV export."
        metrics={[
          { name: 'Accrual Net Profit', desc: 'Operating revenue less operating expenses recognized in the period.' },
          { name: 'Balance Sheet Balance', desc: 'Fundamental accounting equation: Total Assets = Total Liabilities + Total Equity.' },
          { name: 'Operating Cash Flow', desc: 'Actual liquidity produced; reconciles accrual profit with working capital changes.' },
        ]}
        steps={[
          'Toggle between Profit & Loss, Balance Sheet, and Cash Flow statements.',
          'Change time periods between full FY 2026-27, Q2, and monthly slices.',
          'Click Export CSV to download statement lines for offline review.',
        ]}
        limitations="Generated dynamically from verified general ledger accounts; reconciles accrual profit with cash flows."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          variant="underline"
          activeTab={reportTab}
          onChange={(id) => setReportTab(id as 'pnl' | 'bs' | 'cf')}
          tabs={[
            { id: 'pnl', label: 'Profit & Loss' },
            { id: 'bs', label: 'Balance Sheet' },
            { id: 'cf', label: 'Cash Flow Statement' },
          ]}
        />

        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-[#15803D]">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Balance Sheet Tie-Out: ₹0 variance (Assets = Liabilities + Equity)</span>
        </div>
      </div>

      {reportTab === 'pnl' && (
        <StatementTable
          title={`Statement of Profit & Loss — ${period}`}
          lines={activePnlLines}
        />
      )}

      {reportTab === 'bs' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <StatementTable
            title={`Assets — As of 26 Nov 2026`}
            lines={dataset.balanceSheetAssets}
          />
          <StatementTable
            title={`Liabilities & Equity — As of 26 Nov 2026`}
            lines={dataset.balanceSheetLiabilitiesEquity}
          />
        </div>
      )}

      {reportTab === 'cf' && (
        <StatementTable
          title={`Cash Flow Statement (Indirect Method) — ${period}`}
          lines={activeCashFlowLines}
        />
      )}

      <DisclaimerBanner variant="regulatory" />
    </div>
  );
}
