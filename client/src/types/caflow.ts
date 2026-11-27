export type UserRole = 'OWNER' | 'ACCOUNTANT' | 'REVIEWER';

export interface RolePersona {
  role: UserRole;
  name: string;
  title: string;
  email: string;
  canEditBooks: boolean;
  canResolveAudit: boolean;
  canManageSettings: boolean;
}

export interface BusinessProfile {
  id: string;
  name: string;
  legalName: string;
  businessType: string;
  industry: string;
  gstin: string;
  pan: string;
  financialYear: string;
  currency: 'INR';
  address: string;
  city: string;
  state: string;
  email: string;
  phone: string;
  isDemo: boolean;
  lastUpdated: string;
}

export interface KPIMetric {
  id: string;
  label: string;
  amountPaise: number;
  previousAmountPaise: number;
  changePercent: number;
  trendDirection: 'up' | 'down' | 'flat';
  isPositiveTrend: boolean;
  comparisonLabel: string;
  subtitle: string;
}

export interface HealthPillar {
  id: string;
  name: string;
  score: number;
  maxScore: number;
  status: 'HEALTHY' | 'MODERATE' | 'AT_RISK';
  summary: string;
}

export interface HealthScoreSummary {
  score: number;
  maxScore: number;
  riskClassification: 'Low Risk' | 'Moderate Risk' | 'Elevated Risk' | 'Critical Risk';
  summary: string;
  pillars: HealthPillar[];
}

export interface MonthlyCashFlowPoint {
  month: string;
  revenuePaise: number;
  expensesPaise: number;
  cashFlowPaise: number;
}

export type RiskSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type ExceptionStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';

export interface RiskFinding {
  id: string;
  code: string;
  module: 'ACCOUNTING' | 'AUDIT' | 'ADVISORY';
  severity: RiskSeverity;
  title: string;
  shortDescription: string;
  amountPaise: number;
  targetRoute: string;
  status: ExceptionStatus;
  detectedAt: string;
  whatHappened: string;
  whatIsWrong: string;
  whyItMatters: string;
  whatCouldHappenNext: string;
  whatToDo: string[];
  linkedRecords: string[];
  evidenceNote?: string;
}

export type TransactionType = 'INVOICE' | 'BILL' | 'PAYMENT' | 'RECEIPT' | 'EXPENSE' | 'BANK';
export type TransactionStatus = 'POSTED' | 'PAID' | 'PARTIAL' | 'OVERDUE' | 'FLAGGED' | 'UNMATCHED';

export interface TransactionItem {
  id: string;
  date: string;
  reference: string;
  party: string;
  description: string;
  category: string;
  type: TransactionType;
  amountPaise: number;
  status: TransactionStatus;
}

export interface InvoiceItem {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerGstin: string;
  issueDate: string;
  dueDate: string;
  taxablePaise: number;
  gstPaise: number;
  totalPaise: number;
  paidPaise: number;
  status: 'PAID' | 'PARTIAL' | 'UNPAID' | 'OVERDUE';
  daysOverdue: number;
}

export type AccountType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'INCOME' | 'EXPENSE';

export interface AccountItem {
  code: string;
  name: string;
  type: AccountType;
  subType: string;
  normalBalance: 'DEBIT' | 'CREDIT';
  balancePaise: number;
}

export interface JournalEntryLine {
  accountCode: string;
  accountName: string;
  debitPaise: number;
  creditPaise: number;
}

export interface JournalEntryItem {
  id: string;
  entryNumber: string;
  date: string;
  description: string;
  source: string;
  status: 'POSTED' | 'REVERSED';
  lines: JournalEntryLine[];
}

export interface StatementLine {
  label: string;
  amountPaise: number;
  indent?: number;
  isSubtotal?: boolean;
  isTotal?: boolean;
}

export interface BankReconItem {
  id: string;
  source: 'BANK' | 'BOOK';
  date: string;
  reference: string;
  description: string;
  direction: 'DEBIT' | 'CREDIT';
  amountPaise: number;
  status: 'MATCHED' | 'UNMATCHED';
  matchedWithId?: string;
}

export interface GstReconRow {
  id: string;
  billNumber: string;
  supplierName: string;
  supplierGstin: string;
  invoiceNumber: string;
  invoiceDate: string;
  booksTaxablePaise: number;
  booksTaxPaise: number;
  gstr2bTaxablePaise: number;
  gstr2bTaxPaise: number;
  status: 'MATCHED' | 'AMOUNT_MISMATCH' | 'MISSING_IN_GSTR2B' | 'MISSING_IN_BOOKS';
  atRiskItcPaise: number;
}

export interface ComplianceTask {
  id: string;
  title: string;
  category: 'GST' | 'TDS' | 'INCOME_TAX' | 'CLOSING';
  period: string;
  dueDate: string;
  status: 'UPCOMING' | 'DUE_SOON' | 'OVERDUE' | 'COMPLETED';
}

export interface AuditTrailEvent {
  id: string;
  timestamp: string;
  user: string;
  role: UserRole;
  action: string;
  module: 'ACCOUNTING' | 'AUDIT' | 'ADVISORY' | 'SYSTEM';
  relatedRecord: string;
  details: string;
}

export interface BudgetCategoryItem {
  accountCode: string;
  category: string;
  budgetPaise: number;
  actualPaise: number;
  status: 'ON_TRACK' | 'WARNING' | 'OVERSPENT';
}

export interface AgeingBucket {
  bucket: 'Current' | '1–30 Days' | '31–60 Days' | '61–90 Days' | '90+ Days';
  receivablesPaise: number;
  payablesPaise: number;
}

export interface ScenarioPoint {
  month: string;
  baseRevenuePaise: number;
  baseExpensesPaise: number;
  baseCashPaise: number;
  optimisticCashPaise: number;
  conservativeCashPaise: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  severity: RiskSeverity;
  timestamp: string;
  read: boolean;
  targetRoute: string;
}

export interface AdvisorMessage {
  id: string;
  sender: 'USER' | 'ADVISOR';
  timestamp: string;
  content: string;
  verifiedFacts?: string[];
  interpretations?: string[];
  nextSteps?: string[];
}
