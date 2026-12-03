import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/database';
import { User } from '../models/User';
import { Business } from '../models/Business';
import { Membership } from '../models/Membership';
import { Transaction } from '../models/Transaction';
import { Invoice } from '../models/Invoice';
import { JournalEntry } from '../models/JournalEntry';
import { BankTransaction } from '../models/BankTransaction';
import { ComplianceCheck } from '../models/ComplianceCheck';
import { AuditLog } from '../models/AuditLog';
import { Notification } from '../models/Notification';

export async function runSeed() {
  console.log('[Seed] Starting database seeding...');
  await connectDatabase();

  // Clear existing collections safely
  await Promise.all([
    User.deleteMany({}),
    Business.deleteMany({}),
    Membership.deleteMany({}),
    Transaction.deleteMany({}),
    Invoice.deleteMany({}),
    JournalEntry.deleteMany({}),
    BankTransaction.deleteMany({}),
    ComplianceCheck.deleteMany({}),
    AuditLog.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  console.log('[Seed] Cleared existing demo collections.');

  // 1. Create Users
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('Password123!', salt);

  const ownerUser = await User.create({
    name: 'Rajesh Sharma',
    email: 'rajesh@sharmamfg.com',
    passwordHash,
    status: 'ACTIVE',
  });

  const accountantUser = await User.create({
    name: 'Priya Verma',
    email: 'priya@sharmamfg.com',
    passwordHash,
    status: 'ACTIVE',
  });

  const reviewerUser = await User.create({
    name: 'CA Ananya Rao',
    email: 'ananya@raoassociates.in',
    passwordHash,
    status: 'ACTIVE',
  });

  console.log('[Seed] Created 3 users: Rajesh Sharma (Owner), Priya Verma (Accountant), CA Ananya Rao (Reviewer).');

  // 2. Create Businesses
  const sharmaBiz = await Business.create({
    name: 'Sharma Manufacturing',
    legalName: 'Sharma Auto Components Pvt Ltd',
    businessType: 'Private Limited',
    industry: 'Automotive & Precision Engineering',
    gstin: '27AABCS1429B1Z1',
    pan: 'AABCS1429B',
    address: 'Plot 44, MIDC Industrial Area, Chakan',
    city: 'Pune',
    state: 'Maharashtra',
    country: 'India',
    financialYear: 'FY 2026–27',
    currency: 'INR',
    ownerId: ownerUser._id,
    isDemo: true,
  });

  const nandaBiz = await Business.create({
    name: 'Nanda Retail',
    legalName: 'Nanda Lifestyle & Fashion LLP',
    businessType: 'LLP',
    industry: 'Retail & Consumer Goods',
    gstin: '27AABCN8492C1Z4',
    pan: 'AABCN8492C',
    address: 'Shop 12, Phoenix Marketcity, Kurla',
    city: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    financialYear: 'FY 2026–27',
    currency: 'INR',
    ownerId: ownerUser._id,
    isDemo: true,
  });

  console.log('[Seed] Created businesses: Sharma Manufacturing and Nanda Retail.');

  // 3. Create Memberships
  await Membership.create([
    {
      userId: ownerUser._id,
      businessId: sharmaBiz._id,
      role: 'OWNER',
      permissions: { canEditBooks: true, canResolveAudit: true, canManageSettings: true },
    },
    {
      userId: accountantUser._id,
      businessId: sharmaBiz._id,
      role: 'ACCOUNTANT',
      permissions: { canEditBooks: true, canResolveAudit: false, canManageSettings: false },
    },
    {
      userId: reviewerUser._id,
      businessId: sharmaBiz._id,
      role: 'REVIEWER',
      permissions: { canEditBooks: false, canResolveAudit: true, canManageSettings: false },
    },
    // Nanda Retail memberships
    {
      userId: ownerUser._id,
      businessId: nandaBiz._id,
      role: 'OWNER',
      permissions: { canEditBooks: true, canResolveAudit: true, canManageSettings: true },
    },
    {
      userId: accountantUser._id,
      businessId: nandaBiz._id,
      role: 'ACCOUNTANT',
      permissions: { canEditBooks: true, canResolveAudit: false, canManageSettings: false },
    },
  ]);

  // 4. Seed Transactions for Sharma Manufacturing
  const transactionsData = [
    {
      businessId: sharmaBiz._id,
      transactionNumber: 'TXN-101',
      reference: 'PAY-201',
      date: '2026-11-20',
      party: 'Bharat Steel Traders',
      description: 'Raw material mild steel billets batch #881',
      category: 'Raw Material Purchases',
      type: 'PAYMENT',
      amountPaise: 1200000,
      status: 'FLAGGED',
      paymentMethod: 'NEFT',
    },
    {
      businessId: sharmaBiz._id,
      transactionNumber: 'TXN-102',
      reference: 'PAY-202',
      date: '2026-11-22',
      party: 'Bharat Steel Traders',
      description: 'Raw material MS billets batch #881 (duplicate reference)',
      category: 'Raw Material Purchases',
      type: 'PAYMENT',
      amountPaise: 1200000,
      status: 'FLAGGED',
      paymentMethod: 'RTGS',
    },
    {
      businessId: sharmaBiz._id,
      transactionNumber: 'TXN-103',
      reference: 'INV-101',
      date: '2026-11-18',
      party: 'Tata Motors Component Div',
      description: 'Precision gear shafts delivery under PO-4412',
      category: 'Operating Sales',
      type: 'INVOICE',
      amountPaise: 14750000,
      status: 'POSTED',
      paymentMethod: 'BANK_TRANSFER',
    },
    {
      businessId: sharmaBiz._id,
      transactionNumber: 'TXN-104',
      reference: 'EXP-301',
      date: '2026-11-25',
      party: 'Shree Logistics & Transport',
      description: 'Express inter-state freight Chakan to Pune plant',
      category: 'Freight & Logistics',
      type: 'EXPENSE',
      amountPaise: 8250000,
      status: 'POSTED',
      paymentMethod: 'UPI',
    },
    {
      businessId: sharmaBiz._id,
      transactionNumber: 'TXN-105',
      reference: 'BANK-DEB-01',
      date: '2026-11-24',
      party: 'MSEDCL Maharashtra Power',
      description: 'High tension electricity tariff auto-debit',
      category: 'Electricity & Utilities',
      type: 'BANK',
      amountPaise: 640000,
      status: 'UNMATCHED',
      paymentMethod: 'DIRECT_DEBIT',
    },
    {
      businessId: sharmaBiz._id,
      transactionNumber: 'TXN-106',
      reference: 'RCPT-098',
      date: '2026-11-21',
      party: 'Mahindra Auto Parts',
      description: 'Partial payment against invoice INV-092',
      category: 'Accounts Receivable',
      type: 'RECEIPT',
      amountPaise: 5000000,
      status: 'PAID',
      paymentMethod: 'NEFT',
    },
  ];

  await Transaction.insertMany(transactionsData);
  console.log(`[Seed] Seeded ${transactionsData.length} transactions.`);

  // 5. Seed Invoices for Sharma Manufacturing
  const invoicesData = [
    {
      businessId: sharmaBiz._id,
      invoiceNumber: 'INV-101',
      customerName: 'Tata Motors Component Div',
      customerGstin: '27AAACT2727Q1ZW',
      issueDate: '2026-10-15',
      dueDate: '2026-11-15',
      taxablePaise: 12500000,
      gstPaise: 2250000,
      totalPaise: 14750000,
      amountPaidPaise: 0,
      balanceDuePaise: 14750000,
      status: 'OVERDUE',
      daysOverdue: 12,
    },
    {
      businessId: sharmaBiz._id,
      invoiceNumber: 'INV-102',
      customerName: 'Bharat Forge Precision',
      customerGstin: '27AAACB0001A1Z5',
      issueDate: '2026-10-20',
      dueDate: '2026-11-20',
      taxablePaise: 5500000,
      gstPaise: 990000,
      totalPaise: 6490000,
      amountPaidPaise: 0,
      balanceDuePaise: 6490000,
      status: 'OVERDUE',
      daysOverdue: 7,
    },
    {
      businessId: sharmaBiz._id,
      invoiceNumber: 'INV-103',
      customerName: 'Kirloskar Oil Engines',
      customerGstin: '27AAACK1234F1ZX',
      issueDate: '2026-11-05',
      dueDate: '2026-12-05',
      taxablePaise: 8000000,
      gstPaise: 1440000,
      totalPaise: 9440000,
      amountPaidPaise: 0,
      balanceDuePaise: 9440000,
      status: 'UNPAID',
      daysOverdue: 0,
    },
    {
      businessId: sharmaBiz._id,
      invoiceNumber: 'INV-104',
      customerName: 'Mahindra Auto Parts',
      customerGstin: '27AAACM9999P1ZK',
      issueDate: '2026-11-10',
      dueDate: '2026-12-10',
      taxablePaise: 5780000,
      gstPaise: 1040000,
      totalPaise: 6820000,
      amountPaidPaise: 0,
      balanceDuePaise: 6820000,
      status: 'UNPAID',
      daysOverdue: 0,
    },
  ];

  await Invoice.insertMany(invoicesData);
  console.log(`[Seed] Seeded ${invoicesData.length} customer invoices.`);

  // 6. Seed Balanced Journal Entries
  await JournalEntry.create([
    {
      businessId: sharmaBiz._id,
      entryNumber: 'JV-2026-001',
      date: '2026-11-20',
      description: 'Vendor payment voucher for steel billets',
      reference: 'PAY-201',
      lines: [
        { accountCode: '2000', accountName: 'Accounts Payable', debitPaise: 1200000, creditPaise: 0 },
        { accountCode: '1010', accountName: 'HDFC Current A/c', debitPaise: 0, creditPaise: 1200000 },
      ],
      totalDebitPaise: 1200000,
      totalCreditPaise: 1200000,
      status: 'POSTED',
    },
    {
      businessId: sharmaBiz._id,
      entryNumber: 'JV-2026-002',
      date: '2026-11-25',
      description: 'Freight and logistics payment',
      reference: 'EXP-301',
      lines: [
        { accountCode: '5010', accountName: 'Freight & Logistics', debitPaise: 8250000, creditPaise: 0 },
        { accountCode: '1010', accountName: 'HDFC Current A/c', debitPaise: 0, creditPaise: 8250000 },
      ],
      totalDebitPaise: 8250000,
      totalCreditPaise: 8250000,
      status: 'POSTED',
    },
  ]);

  // 7. Seed Bank Transactions
  await BankTransaction.create([
    {
      businessId: sharmaBiz._id,
      transactionDate: '2026-11-20',
      description: 'NEFT OUT / Bharat Steel Traders',
      reference: 'PAY-201',
      amountPaise: 1200000,
      source: 'BANK',
      status: 'MATCHED',
    },
    {
      businessId: sharmaBiz._id,
      transactionDate: '2026-11-24',
      description: 'ACH DEBIT / MSEDCL Electricity Pune',
      reference: 'BANK-DEB-01',
      amountPaise: 640000,
      source: 'BANK',
      status: 'UNMATCHED',
    },
    {
      businessId: sharmaBiz._id,
      transactionDate: '2026-11-25',
      description: 'UPI / Shree Logistics',
      reference: 'EXP-301',
      amountPaise: 8250000,
      source: 'BANK',
      status: 'MATCHED',
    },
  ]);

  // 8. Seed Compliance / Audit Exceptions
  await ComplianceCheck.create([
    {
      businessId: sharmaBiz._id,
      code: 'EXC-DUP-01',
      module: 'AUDIT',
      severity: 'CRITICAL',
      title: 'Potential Duplicate Supplier Payment',
      shortDescription: 'Two identical payments of ₹12,000 made to Bharat Steel Traders within 48 hours.',
      amountPaise: 1200000,
      targetRoute: '/audit/exceptions',
      status: 'OPEN',
      detectedAt: '2026-11-22T14:30:00Z',
      whatHappened: 'Payment voucher PAY-201 and PAY-202 both paid ₹12,000 for batch #881.',
      whatIsWrong: 'Identical amount, supplier, and narration within 48 hours suggests duplicate payment.',
      whyItMatters: 'Unnecessary cash drain of ₹12,000 requiring supplier credit note or recovery.',
      whatCouldHappenNext: 'Supplier retains double payment; cash flow remains impaired.',
      whatToDo: [
        'Contact Bharat Steel Traders accounts department.',
        'Request credit note CN-882 or immediate bank refund.',
        'Record audit evidence note in this screen.',
      ],
      linkedRecords: ['PAY-201', 'PAY-202'],
    },
    {
      businessId: sharmaBiz._id,
      code: 'EXC-GST-01',
      module: 'AUDIT',
      severity: 'HIGH',
      title: 'GST Input Tax Credit Mismatch (GSTR-2B)',
      shortDescription: '₹36,000 ITC at risk due to vendor reporting lower taxable value.',
      amountPaise: 3600000,
      targetRoute: '/audit/gst',
      status: 'OPEN',
      detectedAt: '2026-11-21T09:00:00Z',
      whatHappened: 'Precision Fasteners reported invoice INV-A88 at ₹1.44L tax instead of ₹1.80L in books.',
      whatIsWrong: 'Buyer cannot claim unmatched ₹36,000 ITC under Section 16(2)(aa) of CGST Act.',
      whyItMatters: 'Potential permanent loss of ₹36,000 tax credit and penalty exposure.',
      whatCouldHappenNext: 'GST portal disallows ITC claim during GSTR-3B monthly filing.',
      whatToDo: [
        'Issue formal notification to Precision Fasteners.',
        'Withhold pending payments until amended GSTR-1 reflects.',
      ],
      linkedRecords: ['BILL-402', 'INV-A88'],
    },
    {
      businessId: sharmaBiz._id,
      code: 'EXC-AR-01',
      module: 'ADVISORY',
      severity: 'HIGH',
      title: 'Elevated Overdue Receivables (>30 Days)',
      shortDescription: '₹2,12,400 across Tata Motors and Bharat Forge is overdue past credit dates.',
      amountPaise: 21240000,
      targetRoute: '/accounting/transactions',
      status: 'OPEN',
      detectedAt: '2026-11-20T11:00:00Z',
      whatHappened: 'Invoices INV-101 and INV-102 remain unsettled past their contractual 30-day term.',
      whatIsWrong: 'DSO has increased to 44 days against a target benchmark of 35 days.',
      whyItMatters: 'Traps operating liquidity and forces reliance on short-term bank credit lines.',
      whatCouldHappenNext: 'Working capital contraction; difficulty meeting vendor and wage liabilities.',
      whatToDo: [
        'Issue statement of accounts to Tata Motors Component Div.',
        'Review credit limit for Bharat Forge Precision.',
      ],
      linkedRecords: ['INV-101', 'INV-102'],
    },
  ]);

  // 9. Seed Notifications & Audit Logs
  await Notification.create([
    {
      businessId: sharmaBiz._id,
      title: 'Critical Duplicate Payment Alert',
      message: 'Detected duplicate payment of ₹12,000 to Bharat Steel Traders (PAY-201 & PAY-202).',
      type: 'ALERT',
      read: false,
      timestamp: '2026-11-22 14:30',
    },
    {
      businessId: sharmaBiz._id,
      title: 'GSTR-2B Reconciliation Mismatch',
      message: '₹36,000 Input Tax Credit at risk with Precision Fasteners.',
      type: 'WARNING',
      read: false,
      timestamp: '2026-11-21 09:15',
    },
  ]);

  await AuditLog.create([
    {
      businessId: sharmaBiz._id,
      user: 'Rajesh Sharma',
      role: 'OWNER',
      action: 'Initialized Sharma Manufacturing Demo Workspace',
      module: 'SYSTEM',
      relatedRecord: 'SEED-INIT',
      details: 'Populated Chart of Accounts, initial ledger vouchers, and baseline audit exceptions.',
      timestamp: new Date().toISOString(),
    },
  ]);

  console.log('[Seed] Seeding completed successfully!');
  await disconnectDatabase();
}

if (require.main === module) {
  runSeed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Seed Error]:', err);
      process.exit(1);
    });
}
