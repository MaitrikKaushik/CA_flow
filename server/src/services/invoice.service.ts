import { Types } from 'mongoose';
import { Invoice, IInvoice } from '../models/Invoice';
import { AuditLog } from '../models/AuditLog';
import { NotFoundError, BadRequestError } from '../utils/errors';

export class InvoiceService {
  static async listInvoices(businessId: string, query: { status?: string; search?: string }) {
    const filter: any = { businessId };
    if (query.status && query.status !== 'ALL') {
      filter.status = query.status;
    }
    if (query.search) {
      const q = query.search.trim();
      filter.$or = [
        { invoiceNumber: { $regex: q, $options: 'i' } },
        { customerName: { $regex: q, $options: 'i' } },
        { customerGstin: { $regex: q, $options: 'i' } },
      ];
    }

    const invoices = await Invoice.find(filter).sort({ issueDate: -1, createdAt: -1 });
    return invoices.map((inv) => ({
      id: inv._id,
      invoiceNumber: inv.invoiceNumber,
      customerName: inv.customerName,
      customerGstin: inv.customerGstin,
      issueDate: inv.issueDate,
      dueDate: inv.dueDate,
      taxablePaise: inv.taxablePaise,
      gstPaise: inv.gstPaise,
      totalPaise: inv.totalPaise,
      paidPaise: inv.amountPaidPaise,
      status: inv.status,
      daysOverdue: inv.daysOverdue,
    }));
  }

  static async createInvoice(businessId: string, data: any, userName = 'System User') {
    const existing = await Invoice.findOne({ businessId, invoiceNumber: data.invoiceNumber });
    if (existing) {
      throw new BadRequestError(`Invoice number ${data.invoiceNumber} already exists`);
    }

    const gstRate = data.gstRate ?? 0.18;
    const taxablePaise = data.taxablePaise;
    const gstPaise = Math.round(taxablePaise * gstRate);
    const totalPaise = taxablePaise + gstPaise;

    const invoice = await Invoice.create({
      businessId,
      invoiceNumber: data.invoiceNumber,
      customerName: data.customerName.trim(),
      customerGstin: (data.customerGstin || '').trim().toUpperCase(),
      issueDate: data.issueDate,
      dueDate: data.dueDate,
      taxablePaise,
      gstPaise,
      totalPaise,
      amountPaidPaise: 0,
      balanceDuePaise: totalPaise,
      status: 'UNPAID',
      daysOverdue: 0,
    });

    await AuditLog.create({
      businessId,
      user: userName,
      role: 'ACCOUNTANT',
      action: `Generated Sales Invoice ${invoice.invoiceNumber}`,
      module: 'ACCOUNTING',
      relatedRecord: invoice.invoiceNumber,
      details: `Billed ₹${(totalPaise / 100).toFixed(2)} to ${invoice.customerName} (Taxable ₹${(taxablePaise / 100).toFixed(2)} + GST ₹${(gstPaise / 100).toFixed(2)})`,
      timestamp: new Date().toISOString(),
    });

    return invoice;
  }

  static async recordPayment(businessId: string, invoiceId: string, data: { paymentAmountPaise: number; paymentDate: string; reference?: string }, userName = 'System User') {
    const invoice = await Invoice.findOne({ _id: invoiceId, businessId });
    if (!invoice) {
      throw new NotFoundError(`Invoice not found: ${invoiceId}`);
    }

    const newPaid = invoice.amountPaidPaise + data.paymentAmountPaise;
    const newBalance = Math.max(0, invoice.totalPaise - newPaid);
    const newStatus = newBalance === 0 ? 'PAID' : 'PARTIAL';

    invoice.amountPaidPaise = newPaid;
    invoice.balanceDuePaise = newBalance;
    invoice.status = newStatus;
    await invoice.save();

    await AuditLog.create({
      businessId,
      user: userName,
      role: 'ACCOUNTANT',
      action: `Recorded collection against ${invoice.invoiceNumber}`,
      module: 'ACCOUNTING',
      relatedRecord: invoice.invoiceNumber,
      details: `Collected ₹${(data.paymentAmountPaise / 100).toFixed(2)}. Remaining balance: ₹${(newBalance / 100).toFixed(2)}.`,
      timestamp: new Date().toISOString(),
    });

    return invoice;
  }
}
