import { BankTransaction } from '../models/BankTransaction';
import { AuditLog } from '../models/AuditLog';
import { NotFoundError } from '../utils/errors';

export class ReconciliationService {
  static async listBankTransactions(businessId: string) {
    const items = await BankTransaction.find({ businessId }).sort({ transactionDate: -1 });
    const bankRows = items.filter((i) => i.source === 'BANK');
    const bookRows = items.filter((i) => i.source === 'BOOK');
    const unmatchedBank = bankRows.filter((i) => i.status === 'UNMATCHED');
    const diffPaise = unmatchedBank.reduce((sum, i) => sum + i.amountPaise, 0);

    return {
      items: items.map((i) => ({
        id: i._id,
        date: i.transactionDate,
        description: i.description,
        reference: i.reference,
        amountPaise: i.amountPaise,
        source: i.source,
        status: i.status,
      })),
      bookBalancePaise: 17000000,
      statementBalancePaise: 17000000 - diffPaise,
      unmatchedDifferencePaise: diffPaise,
      unmatchedCount: unmatchedBank.length,
    };
  }

  static async toggleBankMatch(businessId: string, itemId: string, userName = 'System User') {
    const item = await BankTransaction.findOne({ _id: itemId, businessId });
    if (!item) {
      throw new NotFoundError(`Bank transaction item not found: ${itemId}`);
    }

    item.status = item.status === 'MATCHED' ? 'UNMATCHED' : 'MATCHED';
    await item.save();

    await AuditLog.create({
      businessId,
      user: userName,
      role: 'ACCOUNTANT',
      action: `Marked bank statement row ${item.reference} as ${item.status}`,
      module: 'AUDIT',
      relatedRecord: item.reference,
      details: `Reconciliation status toggled for ₹${(item.amountPaise / 100).toFixed(2)}`,
      timestamp: new Date().toISOString(),
    });

    return item;
  }

  static async getGstReconciliation(businessId: string) {
    // Seeded purchase register vs GSTR-2B comparison data
    const rows = [
      {
        billNumber: 'BILL-401',
        invoiceNumber: 'INV-B101',
        supplierName: 'Bharat Steel Traders',
        supplierGstin: '27AABCU9603R1ZM',
        booksTaxPaise: 216000,
        gstr2bTaxPaise: 216000,
        atRiskItcPaise: 0,
        status: 'MATCHED',
      },
      {
        billNumber: 'BILL-402',
        invoiceNumber: 'INV-A88',
        supplierName: 'Precision Fasteners Ltd',
        supplierGstin: '27AAACP0123D1Z9',
        booksTaxPaise: 180000,
        gstr2bTaxPaise: 144000,
        atRiskItcPaise: 36000,
        status: 'AMOUNT_MISMATCH',
      },
      {
        billNumber: 'BILL-403',
        invoiceNumber: 'INV-Z90',
        supplierName: 'Apex Tooling Works',
        supplierGstin: '27AABCA7741E1ZN',
        booksTaxPaise: 90000,
        gstr2bTaxPaise: 90000,
        atRiskItcPaise: 0,
        status: 'MATCHED',
      },
    ];

    const totalBooksItc = rows.reduce((s, r) => s + r.booksTaxPaise, 0);
    const totalAtRiskItc = rows.reduce((s, r) => s + r.atRiskItcPaise, 0);

    return {
      rows,
      totalBooksItcPaise: totalBooksItc,
      totalAtRiskItcPaise: totalAtRiskItc,
    };
  }
}
