import { Types } from 'mongoose';
import { Transaction, ITransaction } from '../models/Transaction';
import { AuditLog } from '../models/AuditLog';
import { NotFoundError, BadRequestError } from '../utils/errors';

export class TransactionService {
  static async listTransactions(businessId: string, query: {
    search?: string;
    type?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) {
    const filter: any = { businessId };

    if (query.type && query.type !== 'ALL') {
      filter.type = query.type;
    }

    if (query.status && query.status !== 'ALL') {
      filter.status = query.status;
    }

    if (query.search) {
      const q = query.search.trim();
      filter.$or = [
        { reference: { $regex: q, $options: 'i' } },
        { party: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
      ];
    }

    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(100, query.limit || 50));
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      Transaction.find(filter).sort({ date: -1, createdAt: -1 }).skip(skip).limit(limit),
      Transaction.countDocuments(filter),
    ]);

    return {
      items: transactions.map((t) => ({
        id: t._id,
        date: t.date,
        reference: t.reference,
        party: t.party,
        description: t.description,
        category: t.category,
        type: t.type,
        amountPaise: t.amountPaise,
        status: t.status,
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  static async createTransaction(businessId: string, data: any, userId?: string, userName = 'System User', userRole = 'ACCOUNTANT') {
    const txnCount = await Transaction.countDocuments({ businessId });
    const transactionNumber = `TXN-${1001 + txnCount}`;

    const txn = await Transaction.create({
      businessId,
      transactionNumber,
      reference: data.reference,
      date: data.date,
      party: data.party.trim(),
      description: data.description.trim(),
      category: data.category,
      type: data.type,
      amountPaise: data.amountPaise,
      status: data.status || 'POSTED',
      paymentMethod: data.paymentMethod || 'BANK_TRANSFER',
      createdBy: userId,
    });

    await AuditLog.create({
      businessId,
      userId,
      user: userName,
      role: userRole,
      action: `Created ${txn.type} entry ${txn.reference}`,
      module: 'ACCOUNTING',
      relatedRecord: txn.reference,
      details: `Posted ₹${(txn.amountPaise / 100).toFixed(2)} to ${txn.category} for ${txn.party}`,
      timestamp: new Date().toISOString(),
    });

    return txn;
  }

  static async importCsvTransactions(businessId: string, rows: any[], userId?: string, userName = 'System User') {
    const existing = await Transaction.find({ businessId }).select('reference');
    const existingRefs = new Set(existing.map((t) => t.reference.toLowerCase()));

    const validRowsToInsert: any[] = [];
    const duplicates: string[] = [];
    const errors: { row: number; reason: string }[] = [];

    rows.forEach((row, index) => {
      const rowNum = index + 1;
      if (!row.reference || !row.date || !row.amountPaise || row.amountPaise <= 0) {
        errors.push({ row: rowNum, reason: 'Missing required date, reference or valid positive amount' });
        return;
      }

      if (existingRefs.has(row.reference.toLowerCase())) {
        duplicates.push(row.reference);
        return;
      }

      existingRefs.add(row.reference.toLowerCase());
      validRowsToInsert.push({
        businessId,
        transactionNumber: `TXN-CSV-${Date.now().toString().slice(-4)}-${rowNum}`,
        reference: row.reference,
        date: row.date,
        party: row.party || 'CSV Counterparty',
        description: row.description || 'Imported via CSV',
        category: row.category || 'General Operating Expense',
        type: row.type || 'BANK',
        amountPaise: row.amountPaise,
        status: 'POSTED',
        createdBy: userId,
      });
    });

    if (validRowsToInsert.length > 0) {
      await Transaction.insertMany(validRowsToInsert);
      await AuditLog.create({
        businessId,
        user: userName,
        role: 'ACCOUNTANT',
        action: `Batch imported ${validRowsToInsert.length} CSV transactions`,
        module: 'ACCOUNTING',
        relatedRecord: `Batch-${Date.now()}`,
        details: `Imported ${validRowsToInsert.length} rows, skipped ${duplicates.length} duplicates and ${errors.length} errors.`,
        timestamp: new Date().toISOString(),
      });
    }

    return {
      importedCount: validRowsToInsert.length,
      duplicateCount: duplicates.length,
      errorCount: errors.length,
      duplicates,
      errors,
    };
  }
}
