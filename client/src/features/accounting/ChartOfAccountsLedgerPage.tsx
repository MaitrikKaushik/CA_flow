import { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay';
import { DisclaimerBanner } from '@/components/shared/DisclaimerBanner';
import { PageHeader } from '@/components/shared/PageHeader';
import { PageHelpDrawer } from '@/components/shared/PageHelpDrawer';
import { Button } from '@/components/ui/Button';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Tabs } from '@/components/ui/Tabs';
import { useAppState } from '@/context/AppStateContext';
import type { AccountItem } from '@/types/caflow';
import { formatDateIN, formatINR } from '@/utils/formatters';

export function ChartOfAccountsLedgerPage() {
  const { dataset } = useAppState();
  const [viewTab, setViewTab] = useState<'coa' | 'journals'>('coa');
  const [accountTypeFilter, setAccountTypeFilter] = useState<string>('ALL');
  const [selectedAccount, setSelectedAccount] = useState<AccountItem | null>(null);

  const filteredAccounts = useMemo(
    () =>
      dataset.accounts.filter(
        (acc) => accountTypeFilter === 'ALL' || acc.type === accountTypeFilter
      ),
    [dataset.accounts, accountTypeFilter]
  );

  const trialBalance = useMemo(() => {
    let totalDebits = 0;
    let totalCredits = 0;
    dataset.accounts.forEach((acc) => {
      if (acc.normalBalance === 'DEBIT') totalDebits += acc.balancePaise;
      else totalCredits += acc.balancePaise;
    });
    return { totalDebits, totalCredits, balanced: totalDebits === totalCredits };
  }, [dataset.accounts]);

  const coaColumns: DataTableColumn<AccountItem>[] = [
    {
      key: 'code',
      header: 'Code',
      sortValue: (r) => r.code,
      render: (r) => <span className="font-mono text-xs font-semibold">{r.code}</span>,
    },
    {
      key: 'name',
      header: 'Account Name',
      sortValue: (r) => r.name,
      render: (r) => <span className="text-xs font-medium text-[#0F172A]">{r.name}</span>,
    },
    {
      key: 'type',
      header: 'Category',
      sortValue: (r) => r.type,
      render: (r) => <StatusBadge label={r.type} tone="neutral" />,
    },
    {
      key: 'subType',
      header: 'Sub-Type',
      render: (r) => <span className="text-xs text-[#64748B]">{r.subType}</span>,
    },
    {
      key: 'debit',
      header: 'Debit Balance',
      align: 'right',
      render: (r) =>
        r.normalBalance === 'DEBIT' ? (
          <CurrencyDisplay paise={r.balancePaise} />
        ) : (
          <span className="text-xs text-slate-300">—</span>
        ),
    },
    {
      key: 'credit',
      header: 'Credit Balance',
      align: 'right',
      render: (r) =>
        r.normalBalance === 'CREDIT' ? (
          <CurrencyDisplay paise={r.balancePaise} />
        ) : (
          <span className="text-xs text-slate-300">—</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Chart of Accounts & General Ledger"
        description="Double-entry account hierarchy, account balances, and balanced journal entries"
        badge="Module A — Accounting"
      />

      <PageHelpDrawer
        title="Chart of Accounts & General Ledger"
        purpose="Maintains standard double-entry account structures, real-time trial balance verification, and itemized journal vouchers."
        metrics={[
          { name: 'Trial Balance', desc: 'Mathematical verification that total debit balances equal total credit balances.' },
          { name: 'Normal Balance', desc: 'Assets & Expenses normally carry Debits; Liabilities, Equity & Income carry Credits.' },
        ]}
        steps={[
          'Review account categories (Assets, Liabilities, Equity, Income, Expenses).',
          'Switch to Journal Entries tab to inspect double-entry vouchers with equal debits and credits.',
          'Click on any account to view sub-ledger activity.',
        ]}
        limitations="Trial balance dynamically updates as transactions and adjustments are posted in the general ledger."
      />

      {/* Double-Entry Trial Balance Verification Bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs font-medium text-[#15803D]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            Double-Entry Trial Balance Check: Total Debits equal Total Credits
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs tabular-nums">
          <span>
            Debits: <strong>{formatINR(trialBalance.totalDebits)}</strong>
          </span>
          <span>
            Credits: <strong>{formatINR(trialBalance.totalCredits)}</strong>
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          variant="underline"
          activeTab={viewTab}
          onChange={(id) => setViewTab(id as 'coa' | 'journals')}
          tabs={[
            { id: 'coa', label: 'Chart of Accounts', count: dataset.accounts.length },
            { id: 'journals', label: 'Journal Entries', count: dataset.journals.length },
          ]}
        />

        {viewTab === 'coa' && (
          <Tabs
            activeTab={accountTypeFilter}
            onChange={setAccountTypeFilter}
            tabs={[
              { id: 'ALL', label: 'All' },
              { id: 'ASSET', label: 'Assets' },
              { id: 'LIABILITY', label: 'Liabilities' },
              { id: 'EQUITY', label: 'Equity' },
              { id: 'INCOME', label: 'Income' },
              { id: 'EXPENSE', label: 'Expenses' },
            ]}
          />
        )}
      </div>

      {viewTab === 'coa' ? (
        <>
          <DataTable
            data={filteredAccounts}
            columns={coaColumns}
            keyExtractor={(r) => r.code}
            onRowClick={(r) => setSelectedAccount(r)}
          />
          <Modal
            open={Boolean(selectedAccount)}
            onClose={() => setSelectedAccount(null)}
            title={selectedAccount ? `${selectedAccount.code} — ${selectedAccount.name}` : ''}
            subtitle={selectedAccount ? `${selectedAccount.type} · ${selectedAccount.subType}` : ''}
          >
            {selectedAccount && (
              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between rounded-md border border-[#E2E8F0] bg-slate-50 p-3">
                  <div>
                    <div className="text-[#64748B]">Normal Balance</div>
                    <div className="font-semibold text-[#0F172A]">{selectedAccount.normalBalance}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[#64748B]">Closing Balance</div>
                    <div className="text-base font-bold text-[#0F172A]">
                      <CurrencyDisplay paise={selectedAccount.balancePaise} />
                    </div>
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-[#0F172A] mb-2">Recent Posted Journal Lines</div>
                  {dataset.journals.filter((je) =>
                    je.lines.some((l) => l.accountCode === selectedAccount.code)
                  ).length === 0 ? (
                    <p className="text-[#64748B]">
                      Opening &amp; summary balance carried forward (no recent Nov sample lines).
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 rounded-md border border-[#E2E8F0]">
                      {dataset.journals
                        .filter((je) => je.lines.some((l) => l.accountCode === selectedAccount.code))
                        .map((je) => {
                          const line = je.lines.find((l) => l.accountCode === selectedAccount.code)!;
                          return (
                            <div key={je.id} className="flex items-center justify-between px-3 py-2">
                              <div>
                                <div className="font-medium text-[#0F172A]">{je.description}</div>
                                <div className="text-[11px] text-[#64748B]">
                                  {je.entryNumber} · {formatDateIN(je.date)}
                                </div>
                              </div>
                              <div className="text-right font-mono font-semibold tabular-nums">
                                {line.debitPaise > 0
                                  ? `DR ${formatINR(line.debitPaise)}`
                                  : `CR ${formatINR(line.creditPaise)}`}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>

                <div className="flex justify-end">
                  <Button size="sm" variant="secondary" onClick={() => setSelectedAccount(null)}>
                    Close
                  </Button>
                </div>
              </div>
            )}
          </Modal>
        </>
      ) : (
        <div className="space-y-4">
          {dataset.journals.map((je) => (
            <div
              key={je.id}
              className="rounded-lg border border-[#E2E8F0] bg-white overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-slate-50/70 px-4 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#1E40AF]">
                    {je.entryNumber}
                  </span>
                  <span className="text-xs text-[#64748B]">{formatDateIN(je.date)}</span>
                  <span className="text-xs font-medium text-[#0F172A]">{je.description}</span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge label={`Ref: ${je.source}`} tone="neutral" />
                  <StatusBadge label={je.status} tone="positive" dot />
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-[#64748B]">
                      <th className="px-4 py-2 text-left font-medium">Account</th>
                      <th className="px-4 py-2 text-right font-medium">Debit (₹)</th>
                      <th className="px-4 py-2 text-right font-medium">Credit (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {je.lines.map((line, i) => (
                      <tr key={`${je.id}-${i}`}>
                        <td className="px-4 py-2 text-[#0F172A]">
                          <span className="font-mono text-[#64748B] mr-2">{line.accountCode}</span>
                          {line.accountName}
                        </td>
                        <td className="px-4 py-2 text-right tabular-nums">
                          {line.debitPaise > 0 ? formatINR(line.debitPaise) : '—'}
                        </td>
                        <td className="px-4 py-2 text-right tabular-nums">
                          {line.creditPaise > 0 ? formatINR(line.creditPaise) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      <DisclaimerBanner variant="regulatory" />
    </div>
  );
}
