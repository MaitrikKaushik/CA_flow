import React, { useState } from 'react';
import { CheckCircle2, FileSpreadsheet, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FormField, inputBaseClasses } from '@/components/ui/FormField';
import { Modal } from '@/components/ui/Modal';
import { useAppState } from '@/context/AppStateContext';
import type { TransactionType } from '@/types/caflow';
import { formatINR } from '@/utils/formatters';

export function QuickActionModals() {
  const {
    quickActionModal,
    setQuickActionModal,
    addTransaction,
    addInvoice,
    persona,
  } = useAppState();

  // Add Transaction Form State
  const [txnDate, setTxnDate] = useState('2026-11-27');
  const [txnParty, setTxnParty] = useState('');
  const [txnCategory, setTxnCategory] = useState('Freight & Logistics');
  const [txnType, setTxnType] = useState<TransactionType>('EXPENSE');
  const [txnAmount, setTxnAmount] = useState('');
  const [txnDesc, setTxnDesc] = useState('');
  const [txnError, setTxnError] = useState('');

  // Create Invoice Form State
  const [invCustomer, setInvCustomer] = useState('');
  const [invGstin, setInvGstin] = useState('');
  const [invDueDate, setInvDueDate] = useState('2026-12-27');
  const [invTaxable, setInvTaxable] = useState('');
  const [invError, setInvError] = useState('');

  // CSV Upload Preview State
  const [csvFileName, setCsvFileName] = useState<string>('');
  const [csvSuccess, setCsvSuccess] = useState(false);

  const closeAll = () => {
    setQuickActionModal(null);
    setTxnError('');
    setInvError('');
    setCsvSuccess(false);
  };

  const handleTransactionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!persona.canEditBooks) {
      setTxnError('Reviewer role is read-only for accounting entries. Switch to Owner or Accountant.');
      return;
    }
    const rupees = Number(txnAmount);
    if (!txnParty.trim() || !txnDesc.trim() || !Number.isFinite(rupees) || rupees <= 0) {
      setTxnError('Please enter a valid party, description, and positive INR amount.');
      return;
    }
    addTransaction({
      date: txnDate,
      reference: `${txnType === 'RECEIPT' ? 'RCPT' : 'EXP'}-${Math.floor(310 + Math.random() * 600)}`,
      party: txnParty.trim(),
      description: txnDesc.trim(),
      category: txnCategory,
      type: txnType,
      amountPaise: Math.round(rupees * 100),
      status: 'POSTED',
    });
    setTxnParty('');
    setTxnAmount('');
    setTxnDesc('');
    closeAll();
  };

  const handleInvoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!persona.canEditBooks) {
      setInvError('Reviewer role cannot issue invoices. Switch to Owner or Accountant.');
      return;
    }
    const taxableRupees = Number(invTaxable);
    if (!invCustomer.trim() || !Number.isFinite(taxableRupees) || taxableRupees <= 0) {
      setInvError('Please enter customer name and a valid taxable amount in INR.');
      return;
    }
    const taxablePaise = Math.round(taxableRupees * 100);
    const gstPaise = Math.round(taxablePaise * 0.18);
    addInvoice({
      invoiceNumber: `INV-${Math.floor(106 + Math.random() * 80)}`,
      customerName: invCustomer.trim(),
      customerGstin: invGstin.trim().toUpperCase() || '27AABCU9603R1ZM',
      issueDate: '2026-11-27',
      dueDate: invDueDate,
      taxablePaise,
      gstPaise,
      totalPaise: taxablePaise + gstPaise,
    });
    setInvCustomer('');
    setInvGstin('');
    setInvTaxable('');
    closeAll();
  };

  const handleSampleCsvImport = () => {
    if (!persona.canEditBooks) return;
    addTransaction({
      date: '2026-11-26',
      reference: 'CSV-HDFC-401',
      party: 'Maharashtra State Electricity',
      description: 'Imported from bank-nov-2026.csv (Utility Bill)',
      category: 'Electricity & Utilities',
      type: 'BANK',
      amountPaise: 640_000,
      status: 'POSTED',
    });
    setCsvSuccess(true);
  };

  return (
    <>
      {/* Add Transaction Modal */}
      <Modal
        open={quickActionModal === 'add-transaction'}
        onClose={closeAll}
        title="Add Demo Transaction"
        subtitle="Adds a record to local frontend demo state (no backend posting)"
      >
        <form onSubmit={handleTransactionSubmit} className="space-y-4">
          {!persona.canEditBooks && (
            <div className="flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>Active role ({persona.role}) has read-only access to ledger entries.</span>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Date" required>
              <input
                type="date"
                value={txnDate}
                onChange={(e) => setTxnDate(e.target.value)}
                className={inputBaseClasses}
              />
            </FormField>
            <FormField label="Type" required>
              <select
                value={txnType}
                onChange={(e) => setTxnType(e.target.value as TransactionType)}
                className={inputBaseClasses}
              >
                <option value="EXPENSE">Expense</option>
                <option value="PAYMENT">Supplier Payment</option>
                <option value="RECEIPT">Customer Receipt</option>
                <option value="BILL">Purchase Bill</option>
              </select>
            </FormField>
          </div>
          <FormField label="Party / Counterparty" required>
            <input
              type="text"
              value={txnParty}
              onChange={(e) => setTxnParty(e.target.value)}
              placeholder="e.g., Bharat Steel Traders"
              className={inputBaseClasses}
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Category" required>
              <select
                value={txnCategory}
                onChange={(e) => setTxnCategory(e.target.value)}
                className={inputBaseClasses}
              >
                <option value="Freight & Logistics">Freight & Logistics</option>
                <option value="Raw Material Purchases">Raw Material Purchases</option>
                <option value="Electricity & Utilities">Electricity & Utilities</option>
                <option value="Accounts Payable">Accounts Payable</option>
                <option value="Accounts Receivable">Accounts Receivable</option>
              </select>
            </FormField>
            <FormField label="Amount (INR)" required>
              <input
                type="number"
                min="1"
                step="0.01"
                value={txnAmount}
                onChange={(e) => setTxnAmount(e.target.value)}
                placeholder="15000"
                className={inputBaseClasses}
              />
            </FormField>
          </div>
          <FormField label="Description / Narration" required>
            <input
              type="text"
              value={txnDesc}
              onChange={(e) => setTxnDesc(e.target.value)}
              placeholder="e.g., Raw steel bar delivery against PO-88"
              className={inputBaseClasses}
            />
          </FormField>
          {txnError && <p className="text-xs font-medium text-[#DC2626]">{txnError}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={closeAll}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!persona.canEditBooks}>
              Add to Demo Register
            </Button>
          </div>
        </form>
      </Modal>

      {/* Create Invoice Modal */}
      <Modal
        open={quickActionModal === 'create-invoice'}
        onClose={closeAll}
        title="Create Customer Invoice (Demo)"
        subtitle="Preview GST calculation at 18% and append to demo receivables"
      >
        <form onSubmit={handleInvoiceSubmit} className="space-y-4">
          {!persona.canEditBooks && (
            <div className="flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>Active role ({persona.role}) cannot issue new invoices.</span>
            </div>
          )}
          <FormField label="Customer Name" required>
            <input
              type="text"
              value={invCustomer}
              onChange={(e) => setInvCustomer(e.target.value)}
              placeholder="e.g., Precision Gears India Pvt Ltd"
              className={inputBaseClasses}
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Customer GSTIN" hint="15-character GSTIN (optional in demo)">
              <input
                type="text"
                value={invGstin}
                onChange={(e) => setInvGstin(e.target.value)}
                placeholder="27AABCP1234F1Z2"
                className={inputBaseClasses}
              />
            </FormField>
            <FormField label="Due Date" required>
              <input
                type="date"
                value={invDueDate}
                onChange={(e) => setInvDueDate(e.target.value)}
                className={inputBaseClasses}
              />
            </FormField>
          </div>
          <FormField label="Taxable Value (INR)" required>
            <input
              type="number"
              min="1"
              step="1"
              value={invTaxable}
              onChange={(e) => setInvTaxable(e.target.value)}
              placeholder="50000"
              className={inputBaseClasses}
            />
          </FormField>
          {Number(invTaxable) > 0 && (
            <div className="rounded-md border border-[#E2E8F0] bg-slate-50 px-3.5 py-2.5 text-xs space-y-1">
              <div className="flex justify-between text-[#64748B]">
                <span>Estimated GST (18%):</span>
                <span className="tabular-nums">
                  {formatINR(Math.round(Number(invTaxable) * 18))}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-[#0F172A]">
                <span>Total Invoice Amount:</span>
                <span className="tabular-nums">
                  {formatINR(Math.round(Number(invTaxable) * 118))}
                </span>
              </div>
            </div>
          )}
          {invError && <p className="text-xs font-medium text-[#DC2626]">{invError}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={closeAll}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!persona.canEditBooks}>
              Create Demo Invoice
            </Button>
          </div>
        </form>
      </Modal>

      {/* Upload CSV Modal */}
      <Modal
        open={quickActionModal === 'import-csv'}
        onClose={closeAll}
        title="Import Bank / Transaction CSV (Demo Preview)"
        subtitle="Preview CSV mapping before backend ingestion is connected in Stage 3"
      >
        <div className="space-y-4">
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
            <FileSpreadsheet className="mx-auto h-8 w-8 text-[#1E40AF]" />
            <p className="mt-2 text-sm font-medium text-[#0F172A]">
              Select a CSV file or test with a sample HDFC bank row
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              Supports Date, Narration, Reference, Debit, Credit columns (.csv)
            </p>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setCsvFileName(e.target.files?.[0]?.name ?? '')}
              className="mt-3 block w-full text-xs text-slate-600 file:mr-3 file:rounded-md file:border file:border-[#E2E8F0] file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[#0F172A] hover:file:bg-slate-50"
            />
            {csvFileName && (
              <p className="mt-2 text-xs font-medium text-[#15803D]">
                Selected: {csvFileName} (ready for preview)
              </p>
            )}
          </div>

          {csvSuccess && (
            <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-[#15803D]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Added sample CSV bank entry (CSV-HDFC-401, ₹6,400) to demo transactions.</span>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={closeAll}>
              Close
            </Button>
            <Button
              variant="primary"
              onClick={handleSampleCsvImport}
              disabled={!persona.canEditBooks}
            >
              Simulate CSV Import Row
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
