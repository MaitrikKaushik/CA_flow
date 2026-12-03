import { CheckCircle2 } from 'lucide-react';
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay';
import { DisclaimerBanner } from '@/components/shared/DisclaimerBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { PageHelpDrawer } from '@/components/shared/PageHelpDrawer';
import { Button } from '@/components/ui/Button';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable';
import { StatusBadge, getStatusTone } from '@/components/ui/StatusBadge';
import { useAppState } from '@/context/AppStateContext';
import type { ComplianceTask, GstReconRow } from '@/types/caflow';
import { formatDateIN, formatINR } from '@/utils/formatters';

export function GstCompliancePage() {
  const { dataset, toggleComplianceStatus } = useAppState();

  const totalBooksItc = dataset.gstReconRows.reduce((acc, r) => acc + r.booksTaxPaise, 0);
  const totalAtRisk = dataset.gstReconRows.reduce((acc, r) => acc + r.atRiskItcPaise, 0);

  const gstColumns: DataTableColumn<GstReconRow>[] = [
    {
      key: 'bill',
      header: 'Bill / Invoice',
      render: (r) => (
        <div>
          <div className="font-mono text-xs font-semibold text-[#0F172A]">{r.billNumber}</div>
          <div className="text-[11px] text-[#64748B]">{r.invoiceNumber}</div>
        </div>
      ),
    },
    {
      key: 'supplier',
      header: 'Supplier & GSTIN',
      render: (r) => (
        <div>
          <div className="text-xs font-medium text-[#0F172A]">{r.supplierName}</div>
          <div className="font-mono text-[11px] text-[#64748B]">{r.supplierGstin}</div>
        </div>
      ),
    },
    {
      key: 'booksTax',
      header: 'Books ITC',
      align: 'right',
      render: (r) => <CurrencyDisplay paise={r.booksTaxPaise} />,
    },
    {
      key: 'gstr2bTax',
      header: 'Sample GSTR-2B',
      align: 'right',
      render: (r) => <CurrencyDisplay paise={r.gstr2bTaxPaise} />,
    },
    {
      key: 'atRisk',
      header: 'At-Risk ITC',
      align: 'right',
      render: (r) => (
        <CurrencyDisplay
          paise={r.atRiskItcPaise}
          className={r.atRiskItcPaise > 0 ? 'text-[#DC2626]' : 'text-[#15803D]'}
        />
      ),
    },
    {
      key: 'status',
      header: 'Match Status',
      render: (r) => (
        <StatusBadge
          label={r.status.replace('_', ' ')}
          tone={getStatusTone(r.status)}
          dot
        />
      ),
    },
  ];

  const complianceColumns: DataTableColumn<ComplianceTask>[] = [
    {
      key: 'title',
      header: 'Compliance Task',
      render: (r) => (
        <div>
          <div className="text-xs font-medium text-[#0F172A]">{r.title}</div>
          <div className="text-[11px] text-[#64748B]">{r.period}</div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (r) => <StatusBadge label={r.category} tone="neutral" />,
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      render: (r) => <span className="text-xs text-[#475569]">{formatDateIN(r.dueDate)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge label={r.status.replace('_', ' ')} tone={getStatusTone(r.status)} dot />,
    },
    {
      key: 'action',
      header: 'Preparation',
      align: 'right',
      render: (r) => (
        <Button
          size="sm"
          variant="secondary"
          leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
          onClick={() => toggleComplianceStatus(r.id)}
        >
          {r.status === 'COMPLETED' ? 'Reopen' : 'Mark Prepared'}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="GST & Compliance"
        description="Purchase Register vs GSTR-2B Input Tax Credit reconciliation and statutory tax calendar"
        badge="Module B — Audit & Tax"
      />

      <PageHelpDrawer
        title="GST & ITC Compliance"
        purpose="Cross-references internal purchase registers against supplier GSTR-2B data to safeguard Input Tax Credit (ITC) eligibility."
        metrics={[
          { name: 'Books ITC', desc: 'Input tax credit claimed on purchase bills in internal books.' },
          { name: 'GSTR-2B Auto-Drafted', desc: 'Tax credit auto-drafted from supplier GSTR-1 filings.' },
          { name: 'At-Risk ITC', desc: 'Tax credit at risk due to non-filing or amount mismatches by vendors.' },
        ]}
        steps={[
          'Examine invoice matching statuses (Matched, Amount Mismatch, Missing in GSTR-2B).',
          'Identify non-compliant vendors and trigger dunning or payment holds until filings reflect.',
          'Track statutory compliance filing calendar and mark milestones complete.',
        ]}
        limitations="Compliance preparation workspace; verifies ITC reconciliation to prepare books for statutory CA return filing."
      />

      <DisclaimerBanner
        variant="regulatory"
        message="GST Input Tax Credit Reconciliation: Data compares internal Purchase Register against auto-drafted GSTR-2B statements to highlight credit leakage before return filing."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs text-[#64748B]">Purchase Register ITC</div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-[#0F172A]">
            {formatINR(totalBooksItc)}
          </div>
        </div>
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs text-[#64748B]">Matched Eligible ITC</div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-[#15803D]">
            {formatINR(totalBooksItc - totalAtRisk)}
          </div>
        </div>
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs text-[#64748B]">At-Risk ITC (Mismatch)</div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-[#DC2626]">
            {formatINR(totalAtRisk)}
          </div>
        </div>
      </div>

      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold text-[#0F172A]">
          Purchase Register vs Sample GSTR-2B Comparison
        </h2>
        <DataTable data={dataset.gstReconRows} columns={gstColumns} keyExtractor={(r) => r.id} />
      </section>

      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold text-[#0F172A]">
          Compliance Preparation Calendar
        </h2>
        <DataTable
          data={dataset.complianceTasks}
          columns={complianceColumns}
          keyExtractor={(r) => r.id}
        />
      </section>

      <DisclaimerBanner variant="regulatory" />
    </div>
  );
}
