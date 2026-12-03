import React, { useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, FileSpreadsheet, ShieldAlert, Upload } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FormField, inputBaseClasses } from '@/components/ui/FormField';
import { Modal } from '@/components/ui/Modal';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppState } from '@/context/AppStateContext';
import type { TransactionType } from '@/types/caflow';
import { formatINR } from '@/utils/formatters';

interface ParsedCsvRow {
  rowNumber: number;
  date: string;
  reference: string;
  party: string;
  description: string;
  category: string;
  type: TransactionType;
  amountPaise: number;
  isValid: boolean;
  isDuplicate: boolean;
  validationError?: string;
}

export function QuickActionModals() {
  const {
    quickActionModal,
    setQuickActionModal,
    addTransaction,
    addInvoice,
    persona,
    dataset,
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

  // CSV Import State
  const [csvFileName, setCsvFileName] = useState<string>('');
  const [parsedRows, setParsedRows] = useState<ParsedCsvRow[]>([]);
  const [csvParseError, setCsvParseError] = useState<string>('');
  const [csvSuccessCount, setCsvSuccessCount] = useState<number | null>(null);

  const closeAll = () => {
    setQuickActionModal(null);
    setTxnError('');
    setInvError('');
    setCsvParseError('');
    setParsedRows([]);
    setCsvFileName('');
    setCsvSuccessCount(null);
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

  // Robust CSV Parsing Function
  const parseCsvText = (text: string) => {
    setCsvParseError('');
    setCsvSuccessCount(null);
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length < 2) {
      setCsvParseError('The CSV file must contain a header row and at least one data row.');
      setParsedRows([]);
      return;
    }

    const headerParts = lines[0].split(',').map((h) => h.replace(/^"|"$/g, '').trim().toLowerCase());
    const dateIdx = headerParts.findIndex((h) => h.includes('date'));
    const refIdx = headerParts.findIndex((h) => h.includes('ref') || h.includes('id') || h.includes('voucher'));
    const partyIdx = headerParts.findIndex((h) => h.includes('party') || h.includes('customer') || h.includes('vendor') || h.includes('payee') || h.includes('name'));
    const descIdx = headerParts.findIndex((h) => h.includes('desc') || h.includes('narration') || h.includes('particular'));
    const catIdx = headerParts.findIndex((h) => h.includes('cat') || h.includes('account'));
    const typeIdx = headerParts.findIndex((h) => h.includes('type'));
    const amountIdx = headerParts.findIndex((h) => h.includes('amount') || h.includes('total') || h.includes('debit') || h.includes('value'));

    if (dateIdx === -1 || (amountIdx === -1 && descIdx === -1)) {
      setCsvParseError('CSV headers must include at least Date, Description/Party, and Amount columns.');
      setParsedRows([]);
      return;
    }

    const existingRefs = new Set(dataset.transactions.map((t) => t.reference.toLowerCase()));
    const rows: ParsedCsvRow[] = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map((c) => c.replace(/^"|"$/g, '').trim());
      const rawDate = cols[dateIdx] || '';
      const rawRef = refIdx !== -1 ? cols[refIdx] : `CSV-${Date.now().toString().slice(-4)}-${i}`;
      const rawParty = partyIdx !== -1 ? cols[partyIdx] : (descIdx !== -1 ? cols[descIdx] : 'Direct Counterparty');
      const rawDesc = descIdx !== -1 ? cols[descIdx] : 'Imported transaction entry';
      const rawCat = catIdx !== -1 && cols[catIdx] ? cols[catIdx] : 'General Operating Expense';
      const rawType = typeIdx !== -1 && cols[typeIdx] ? cols[typeIdx].toUpperCase() : 'BANK';
      const rawAmt = amountIdx !== -1 ? cols[amountIdx].replace(/[^0-9.-]/g, '') : '0';

      const numericAmt = parseFloat(rawAmt);
      let isValid = true;
      let validationError = '';

      if (!rawDate || rawDate.length < 8) {
        isValid = false;
        validationError = 'Invalid Date format';
      } else if (isNaN(numericAmt) || numericAmt <= 0) {
        isValid = false;
        validationError = 'Invalid or non-positive Amount';
      } else if (!rawParty && !rawDesc) {
        isValid = false;
        validationError = 'Missing Party or Narration';
      }

      const isDuplicate = existingRefs.has(rawRef.toLowerCase());

      rows.push({
        rowNumber: i,
        date: rawDate,
        reference: rawRef,
        party: rawParty || 'Counterparty',
        description: rawDesc || 'CSV Import',
        category: rawCat,
        type: (['INVOICE', 'BILL', 'PAYMENT', 'RECEIPT', 'EXPENSE', 'BANK'].includes(rawType)
          ? rawType
          : 'EXPENSE') as TransactionType,
        amountPaise: Math.round(numericAmt * 100),
        isValid,
        isDuplicate,
        validationError,
      });
    }

    setParsedRows(rows);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      parseCsvText(content);
    };
    reader.readAsText(file);
  };

  const loadSampleCsv = () => {
    setCsvFileName('sample-hdfc-feed.csv');
    const sample = `Date,Reference,Party,Description,Category,Type,Amount
2026-11-26,CSV-HDFC-801,Adani Gas Ltd,Industrial LPG utility pipeline,Electricity & Utilities,EXPENSE,14500
2026-11-25,CSV-HDFC-802,Shree Ram Transport,Freight charges dispatch to Pune,Freight & Logistics,EXPENSE,8200
2026-11-24,CSV-HDFC-803,TATA Steel Ltd,Advance against PO-94 raw steel,Raw Material Purchases,PAYMENT,45000
2026-11-23,TXN-101,Sharma Engineering,Duplicate payment test row,Accounts Payable,PAYMENT,12000
2026-11-22,CSV-HDFC-805,Precision Castings,Machining components batch,Raw Material Purchases,EXPENSE,0`;
    parseCsvText(sample);
  };

  const handleConfirmImport = () => {
    if (!persona.canEditBooks) return;
    const validRows = parsedRows.filter((r) => r.isValid && !r.isDuplicate);
    if (validRows.length === 0) return;

    validRows.forEach((row) => {
      addTransaction({
        date: row.date,
        reference: row.reference,
        party: row.party,
        description: row.description,
        category: row.category,
        type: row.type,
        amountPaise: row.amountPaise,
        status: 'POSTED',
      });
    });

    setCsvSuccessCount(validRows.length);
    setParsedRows([]);
  };

  const validCount = parsedRows.filter((r) => r.isValid && !r.isDuplicate).length;
  const duplicateCount = parsedRows.filter((r) => r.isDuplicate).length;
  const invalidCount = parsedRows.filter((r) => !r.isValid).length;

  return (
    <>
      {/* Add Transaction Modal */}
      <Modal
        open={quickActionModal === 'add-transaction'}
        onClose={closeAll}
        title="Add Transaction"
        subtitle="Record income, operational expense, or vendor payment voucher"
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
              Save Transaction
            </Button>
          </div>
        </form>
      </Modal>

      {/* Create Invoice Modal */}
      <Modal
        open={quickActionModal === 'create-invoice'}
        onClose={closeAll}
        title="Create Customer Invoice"
        subtitle="Calculate GST at 18% and update accounts receivable"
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
            <FormField label="Customer GSTIN" hint="15-character GSTIN">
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
              Issue Invoice
            </Button>
          </div>
        </form>
      </Modal>

      {/* Upload CSV Modal - Functional In-Browser Engine */}
      <Modal
        open={quickActionModal === 'import-csv'}
        onClose={closeAll}
        title="Import Bank / Transaction CSV"
        subtitle="In-browser CSV parsing, header verification, duplicate checks, and ledger ingestion"
      >
        <div className="space-y-4">
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
            <FileSpreadsheet className="mx-auto h-8 w-8 text-[#1E40AF]" />
            <p className="mt-2 text-sm font-medium text-[#0F172A]">
              Upload a transaction or bank statement (.csv)
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              Expected headers: Date, Reference, Party, Description, Category, Type, Amount
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-slate-50">
                <Upload className="h-3.5 w-3.5 text-[#1E40AF]" />
                <span>Choose Local File</span>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={loadSampleCsv}
                className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-[#1E40AF] hover:bg-blue-100 cursor-pointer"
              >
                Load Sample Bank Feed
              </button>
            </div>
            {csvFileName && (
              <p className="mt-2 text-xs font-medium text-[#1E40AF]">
                Active file: <span className="font-mono">{csvFileName}</span>
              </p>
            )}
          </div>

          {csvParseError && (
            <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-[#DC2626]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{csvParseError}</span>
            </div>
          )}

          {csvSuccessCount !== null && (
            <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-[#15803D]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                Successfully ingested <strong>{csvSuccessCount}</strong> transaction(s) into active general ledger and updated the audit trail!
              </span>
            </div>
          )}

          {parsedRows.length > 0 && (
            <div className="space-y-3">
              {/* Validation Summary Metrics */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded border border-emerald-200 bg-emerald-50/60 p-2">
                  <div className="text-[10px] text-emerald-800">Valid Rows</div>
                  <div className="text-base font-bold text-[#15803D]">{validCount}</div>
                </div>
                <div className="rounded border border-amber-200 bg-amber-50/60 p-2">
                  <div className="text-[10px] text-amber-800">Duplicates Detected</div>
                  <div className="text-base font-bold text-[#D97706]">{duplicateCount}</div>
                </div>
                <div className="rounded border border-red-200 bg-red-50/60 p-2">
                  <div className="text-[10px] text-red-800">Malformed / Invalid</div>
                  <div className="text-base font-bold text-[#DC2626]">{invalidCount}</div>
                </div>
              </div>

              {/* Parsed Rows Preview Table */}
              <div className="max-h-48 overflow-y-auto rounded border border-[#E2E8F0]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-[#E2E8F0] text-[11px] font-medium text-[#64748B]">
                    <tr>
                      <th className="py-1.5 px-2">#</th>
                      <th className="py-1.5 px-2">Date</th>
                      <th className="py-1.5 px-2">Ref</th>
                      <th className="py-1.5 px-2">Party</th>
                      <th className="py-1.5 px-2 text-right">Amount</th>
                      <th className="py-1.5 px-2 text-right">Validation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {parsedRows.map((r) => (
                      <tr key={r.rowNumber} className={!r.isValid ? 'bg-red-50/30' : r.isDuplicate ? 'bg-amber-50/30' : ''}>
                        <td className="py-1.5 px-2 text-[#64748B]">{r.rowNumber}</td>
                        <td className="py-1.5 px-2 font-mono text-[11px]">{r.date}</td>
                        <td className="py-1.5 px-2 font-mono text-[11px]">{r.reference}</td>
                        <td className="py-1.5 px-2 truncate max-w-[120px]">{r.party}</td>
                        <td className="py-1.5 px-2 text-right font-mono">{formatINR(r.amountPaise)}</td>
                        <td className="py-1.5 px-2 text-right">
                          {r.isDuplicate ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#D97706]">
                              <AlertTriangle className="h-3 w-3" /> Duplicate
                            </span>
                          ) : !r.isValid ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#DC2626]">
                              <AlertCircle className="h-3 w-3" /> {r.validationError}
                            </span>
                          ) : (
                            <StatusBadge label="Ready" tone="positive" dot />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <span className="text-[11px] text-[#64748B]">
              {validCount > 0 ? `${validCount} new transaction(s) will be committed.` : 'No valid entries to import.'}
            </span>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={closeAll}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={handleConfirmImport}
                disabled={!persona.canEditBooks || validCount === 0}
              >
                Import {validCount} Valid Records
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
