import { RefreshCw } from 'lucide-react';
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay';
import { DisclaimerBanner } from '@/components/shared/DisclaimerBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { PageHelpDrawer } from '@/components/shared/PageHelpDrawer';
import { Button } from '@/components/ui/Button';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable';
import { StatusBadge, getStatusTone } from '@/components/ui/StatusBadge';
import { useAppState } from '@/context/AppStateContext';
import type { BankReconItem } from '@/types/caflow';
import { formatDateIN, formatINR } from '@/utils/formatters';

export function BankReconciliationPage() {
  const { dataset, toggleBankReconStatus } = useAppState();

  const bankRows = dataset.bankReconItems.filter((i) => i.source === 'BANK');
  const bookRows = dataset.bankReconItems.filter((i) => i.source === 'BOOK');
  const unmatchedBank = bankRows.filter((i) => i.status === 'UNMATCHED');
  const diffPaise = unmatchedBank.reduce((acc, i) => acc + i.amountPaise, 0);

  const columns: DataTableColumn<BankReconItem>[] = [
    {
      key: 'date',
      header: 'Date',
      render: (r) => <span className="text-xs text-[#475569]">{formatDateIN(r.date)}</span>,
    },
    {
      key: 'reference',
      header: 'Reference',
      render: (r) => (
        <div>
          <div className="font-mono text-xs font-semibold text-[#0F172A]">{r.reference}</div>
          <div className="text-[11px] text-[#64748B] max-w-[200px] truncate">{r.description}</div>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (r) => <CurrencyDisplay paise={r.amountPaise} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge label={r.status} tone={getStatusTone(r.status)} dot />,
    },
    {
      key: 'action',
      header: 'Reconciliation',
      align: 'right',
      render: (r) => (
        <Button
          size="sm"
          variant="secondary"
          leftIcon={<RefreshCw className="h-3 w-3" />}
          onClick={() => toggleBankReconStatus(r.id)}
        >
          {r.status === 'MATCHED' ? 'Unmatch' : 'Match Line'}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bank Reconciliation"
        description="Compare HDFC Current Account statement feed against Company Ledger Account 1010"
        badge="Module B — Audit & Tax"
      />

      <PageHelpDrawer
        title="Bank Statement Reconciliation"
        purpose="Ties out external bank statement lines against book bank ledger (Account 1010) to identify unrecorded charges or deposits."
        metrics={[
          { name: 'Book Bank Balance', desc: 'Cash at bank recorded in general ledger Account 1010.' },
          { name: 'Statement Balance', desc: 'Closing balance reported on external bank statement.' },
          { name: 'Unmatched Difference', desc: 'Discrepancy resulting from timing differences or unentered bank fees.' },
        ]}
        steps={[
          'Review bank statement rows against book transaction records.',
          'Click Match/Unmatch on individual statement entries to reconcile differences.',
          'Resolve unmatched bank fees by creating corresponding ledger payment vouchers.',
        ]}
        limitations="Cross-references imported bank statement feeds against company cash books to isolate unresolved variances."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs text-[#64748B]">Book Bank Balance (1010)</div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-[#0F172A]">₹1,70,000</div>
        </div>
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs text-[#64748B]">Bank Statement Balance</div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-[#0F172A]">
            {formatINR(17_000_000 - diffPaise)}
          </div>
        </div>
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs text-[#64748B]">Unmatched Bank Difference</div>
          <div
            className={`mt-1 text-xl font-semibold tabular-nums ${
              diffPaise > 0 ? 'text-[#DC2626]' : 'text-[#15803D]'
            }`}
          >
            {formatINR(diffPaise)} ({unmatchedBank.length} item)
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 2xl:grid-cols-2">
        <div className="space-y-2.5">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            Bank Statement Lines ({bankRows.length})
          </h3>
          <DataTable data={bankRows} columns={columns} keyExtractor={(r) => r.id} />
        </div>

        <div className="space-y-2.5">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            Company Book Entries — Account 1010 ({bookRows.length})
          </h3>
          <DataTable data={bookRows} columns={columns} keyExtractor={(r) => r.id} />
        </div>
      </div>

      <DisclaimerBanner variant="regulatory" />
    </div>
  );
}
