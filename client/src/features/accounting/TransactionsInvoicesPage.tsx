import { useMemo, useState } from 'react';
import { CheckCircle2, FilePlus2, Plus, Search, Upload } from 'lucide-react';
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay';
import { DisclaimerBanner } from '@/components/shared/DisclaimerBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { PageHelpDrawer } from '@/components/shared/PageHelpDrawer';
import { Button } from '@/components/ui/Button';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { StatusBadge, getStatusTone } from '@/components/ui/StatusBadge';
import { Tabs } from '@/components/ui/Tabs';
import { useAppState } from '@/context/AppStateContext';
import type { InvoiceItem, TransactionItem } from '@/types/caflow';
import { formatDateIN, formatINR } from '@/utils/formatters';

export function TransactionsInvoicesPage() {
  const { dataset, setQuickActionModal, markInvoicePaid } = useAppState();
  const [activeTab, setActiveTab] = useState<'transactions' | 'invoices'>('transactions');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState<string>('ALL');
  const [selectedTxn, setSelectedTxn] = useState<TransactionItem | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceItem | null>(null);

  const filteredTxns = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dataset.transactions.filter((t) => {
      const matchesType = typeFilter === 'ALL' || t.type === typeFilter;
      const matchesQuery =
        !q ||
        t.reference.toLowerCase().includes(q) ||
        t.party.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [dataset.transactions, search, typeFilter]);

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dataset.invoices.filter((inv) => {
      const matchesStatus =
        invoiceStatusFilter === 'ALL' || inv.status === invoiceStatusFilter;
      const matchesQuery =
        !q ||
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q) ||
        inv.customerGstin.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [dataset.invoices, search, invoiceStatusFilter]);

  const invoiceTotals = useMemo(() => {
    const totalBilled = dataset.invoices.reduce((acc, i) => acc + i.totalPaise, 0);
    const totalCollected = dataset.invoices.reduce((acc, i) => acc + i.paidPaise, 0);
    const totalOverdue = dataset.invoices
      .filter((i) => i.status === 'OVERDUE')
      .reduce((acc, i) => acc + (i.totalPaise - i.paidPaise), 0);
    return { totalBilled, totalCollected, totalOverdue };
  }, [dataset.invoices]);

  const txnColumns: DataTableColumn<TransactionItem>[] = [
    {
      key: 'date',
      header: 'Date',
      sortValue: (r) => r.date,
      render: (r) => <span className="text-xs text-[#475569]">{formatDateIN(r.date)}</span>,
    },
    {
      key: 'reference',
      header: 'Reference',
      sortValue: (r) => r.reference,
      render: (r) => <span className="font-mono text-xs font-semibold">{r.reference}</span>,
    },
    {
      key: 'party',
      header: 'Party & Narration',
      render: (r) => (
        <div>
          <div className="text-xs font-medium text-[#0F172A]">{r.party}</div>
          <div className="text-[11px] text-[#64748B]">{r.description}</div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (r) => <span className="text-xs text-[#475569]">{r.category}</span>,
    },
    {
      key: 'type',
      header: 'Type',
      render: (r) => <StatusBadge label={r.type} tone="neutral" />,
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      sortValue: (r) => r.amountPaise,
      render: (r) => <CurrencyDisplay paise={r.amountPaise} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge label={r.status} tone={getStatusTone(r.status)} dot />,
    },
  ];

  const invoiceColumns: DataTableColumn<InvoiceItem>[] = [
    {
      key: 'invoiceNumber',
      header: 'Invoice #',
      sortValue: (r) => r.invoiceNumber,
      render: (r) => <span className="font-mono text-xs font-semibold">{r.invoiceNumber}</span>,
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (r) => (
        <div>
          <div className="text-xs font-medium text-[#0F172A]">{r.customerName}</div>
          <div className="text-[11px] font-mono text-[#64748B]">{r.customerGstin}</div>
        </div>
      ),
    },
    {
      key: 'issueDate',
      header: 'Issued',
      sortValue: (r) => r.issueDate,
      render: (r) => <span className="text-xs text-[#475569]">{formatDateIN(r.issueDate)}</span>,
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      sortValue: (r) => r.dueDate,
      render: (r) => (
        <div>
          <div className="text-xs text-[#0F172A]">{formatDateIN(r.dueDate)}</div>
          {r.daysOverdue > 0 && (
            <div className="text-[11px] font-medium text-[#DC2626]">{r.daysOverdue}d overdue</div>
          )}
        </div>
      ),
    },
    {
      key: 'taxable',
      header: 'Taxable',
      align: 'right',
      render: (r) => <CurrencyDisplay paise={r.taxablePaise} />,
    },
    {
      key: 'total',
      header: 'Invoice Total',
      align: 'right',
      sortValue: (r) => r.totalPaise,
      render: (r) => <CurrencyDisplay paise={r.totalPaise} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge label={r.status} tone={getStatusTone(r.status)} dot />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions & Invoices"
        description="Manage day-to-day income, expenses, purchase bills, and GST customer invoices"
        badge="Module A — Accounting"
        actions={
          <>
            <Button
              variant="secondary"
              leftIcon={<Upload className="h-4 w-4" />}
              onClick={() => setQuickActionModal('import-csv')}
            >
              Import CSV
            </Button>
            <Button
              variant="secondary"
              leftIcon={<FilePlus2 className="h-4 w-4" />}
              onClick={() => setQuickActionModal('create-invoice')}
            >
              Create Invoice
            </Button>
            <Button
              variant="primary"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => setQuickActionModal('add-transaction')}
            >
              Add Transaction
            </Button>
          </>
        }
      />

      <PageHelpDrawer
        title="Transactions, Invoices & CSV Ledger Ingestion"
        purpose="Record operational expenditures, vendor payouts, customer sales invoices, and import local CSV statement feeds."
        metrics={[
          { name: 'Total Billed', desc: 'Cumulative value of all customer sales invoices generated.' },
          { name: 'Collected', desc: 'Cash settlements received against customer invoices.' },
          { name: 'Overdue Receivables', desc: 'Open unpaid invoices past their contractual due dates.' },
        ]}
        steps={[
          'Create invoices with automated 18% GST calculation to update open accounts receivable.',
          'Mark collected invoices as Paid to adjust cash balances and remove overdue flags.',
          'Import bank/card statements via CSV with automated header and duplicate checking.',
          'Filter transactions by type (Invoices, Payments, Bills, Bank) to trace vouchers.',
        ]}
        limitations="Operational sales, purchase, and banking records. Updates general ledger and receivables in real time."
      />

      {/* Invoice Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs text-[#64748B]">Total Billed Invoices</div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-[#0F172A]">
            {formatINR(invoiceTotals.totalBilled)}
          </div>
        </div>
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs text-[#64748B]">Collected Against Invoices</div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-[#15803D]">
            {formatINR(invoiceTotals.totalCollected)}
          </div>
        </div>
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
          <div className="text-xs text-[#64748B]">Overdue Receivables (&gt;30 days)</div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-[#DC2626]">
            {formatINR(invoiceTotals.totalOverdue)}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          variant="underline"
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as 'transactions' | 'invoices')}
          tabs={[
            { id: 'transactions', label: 'All Transactions', count: dataset.transactions.length },
            { id: 'invoices', label: 'Customer Invoices', count: dataset.invoices.length },
          ]}
        />

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reference, party, GSTIN..."
              className="h-8 w-56 rounded-md border border-[#E2E8F0] bg-white pl-8 pr-3 text-xs focus:border-[#1E40AF] focus:outline-none"
            />
          </div>

          {activeTab === 'transactions' ? (
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-8 rounded-md border border-[#E2E8F0] bg-white px-2.5 text-xs text-[#0F172A] focus:border-[#1E40AF] focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Types</option>
              <option value="INVOICE">Invoices</option>
              <option value="BILL">Bills</option>
              <option value="PAYMENT">Payments</option>
              <option value="RECEIPT">Receipts</option>
              <option value="EXPENSE">Expenses</option>
              <option value="BANK">Bank Rows</option>
            </select>
          ) : (
            <select
              value={invoiceStatusFilter}
              onChange={(e) => setInvoiceStatusFilter(e.target.value)}
              className="h-8 rounded-md border border-[#E2E8F0] bg-white px-2.5 text-xs text-[#0F172A] focus:border-[#1E40AF] focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Invoices</option>
              <option value="UNPAID">Unpaid</option>
              <option value="OVERDUE">Overdue (&gt;30d)</option>
              <option value="PAID">Settled / Paid</option>
            </select>
          )}
        </div>
      </div>

      {activeTab === 'transactions' ? (
        <DataTable
          data={filteredTxns}
          columns={txnColumns}
          keyExtractor={(r) => r.id}
          pageSize={8}
          onRowClick={(r) => setSelectedTxn(r)}
        />
      ) : (
        <DataTable
          data={filteredInvoices}
          columns={invoiceColumns}
          keyExtractor={(r) => r.id}
          pageSize={8}
          onRowClick={(r) => setSelectedInvoice(r)}
        />
      )}

      <Modal
        open={Boolean(selectedTxn)}
        onClose={() => setSelectedTxn(null)}
        title={`Transaction ${selectedTxn?.reference ?? ''}`}
        subtitle={selectedTxn?.party}
      >
        {selectedTxn && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-md border border-[#E2E8F0] bg-slate-50 p-3">
              <div>
                <div className="text-[#64748B]">Date</div>
                <div className="font-medium text-[#0F172A]">{formatDateIN(selectedTxn.date)}</div>
              </div>
              <div>
                <div className="text-[#64748B]">Amount</div>
                <div className="font-semibold text-[#0F172A]">
                  <CurrencyDisplay paise={selectedTxn.amountPaise} />
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">Category</div>
                <div className="font-medium text-[#0F172A]">{selectedTxn.category}</div>
              </div>
              <div>
                <div className="text-[#64748B]">Type & Status</div>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <StatusBadge label={selectedTxn.type} tone="neutral" />
                  <StatusBadge label={selectedTxn.status} tone={getStatusTone(selectedTxn.status)} dot />
                </div>
              </div>
            </div>
            <div>
              <div className="text-[#64748B] mb-1">Narration</div>
              <div className="rounded-md border border-[#E2E8F0] bg-white p-2.5 text-[#0F172A]">
                {selectedTxn.description}
              </div>
            </div>
            <div className="flex justify-end pt-1">
              <Button variant="secondary" size="sm" onClick={() => setSelectedTxn(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(selectedInvoice)}
        onClose={() => setSelectedInvoice(null)}
        title={`Invoice ${selectedInvoice?.invoiceNumber ?? ''}`}
        subtitle={selectedInvoice?.customerName}
      >
        {selectedInvoice && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-md border border-[#E2E8F0] bg-slate-50 p-3">
              <div>
                <div className="text-[#64748B]">Customer GSTIN</div>
                <div className="font-mono font-medium text-[#0F172A]">{selectedInvoice.customerGstin}</div>
              </div>
              <div>
                <div className="text-[#64748B]">Due Date</div>
                <div className="font-medium text-[#0F172A]">{formatDateIN(selectedInvoice.dueDate)}</div>
              </div>
              <div>
                <div className="text-[#64748B]">Taxable + 18% GST</div>
                <div className="font-medium text-[#0F172A]">
                  {formatINR(selectedInvoice.taxablePaise)} + {formatINR(selectedInvoice.gstPaise)}
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">Total / Paid</div>
                <div className="font-semibold text-[#0F172A]">
                  {formatINR(selectedInvoice.totalPaise)} ({formatINR(selectedInvoice.paidPaise)} paid)
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              {selectedInvoice.status !== 'PAID' && (
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                  onClick={() => {
                    markInvoicePaid(selectedInvoice.id);
                    setSelectedInvoice(null);
                  }}
                >
                  Mark Paid (Record Receipt)
                </Button>
              )}
              <Button variant="secondary" size="sm" onClick={() => setSelectedInvoice(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <DisclaimerBanner variant="regulatory" />
    </div>
  );
}
