import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  Building2,
  FileSpreadsheet,
  GitCompare,
  HelpCircle,
  History,
  Landmark,
  LayoutDashboard,
  PieChart,
  Receipt,
  Sparkles,
} from 'lucide-react';

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  moduleLabel: string;
  description: string;
}

export interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

export const NAVIGATION_GROUPS: NavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      {
        label: 'Dashboard',
        path: '/',
        icon: LayoutDashboard,
        moduleLabel: 'Overview',
        description: 'Executive summary, health score, priority risks, and cash flow pulse',
      },
    ],
  },
  {
    id: 'accounting',
    label: 'Accounting',
    items: [
      {
        label: 'Transactions & Invoices',
        path: '/accounting/transactions',
        icon: Receipt,
        moduleLabel: 'Accounting & Reporting',
        description: 'Sales invoices, purchase bills, payments, expenses, and CSV import',
      },
      {
        label: 'Chart of Accounts & Ledger',
        path: '/accounting/ledger',
        icon: BookOpen,
        moduleLabel: 'Accounting & Reporting',
        description: 'Account balances, double-entry journal entries, and trial balance',
      },
      {
        label: 'Financial Statements',
        path: '/accounting/reports',
        icon: FileSpreadsheet,
        moduleLabel: 'Accounting & Reporting',
        description: 'Profit & Loss, Balance Sheet, and Cash Flow statements',
      },
    ],
  },
  {
    id: 'audit',
    label: 'Audit & Tax',
    items: [
      {
        label: 'Audit & Exceptions',
        path: '/audit/exceptions',
        icon: AlertTriangle,
        moduleLabel: 'Auditing, Assurance & Taxation',
        description: 'Duplicate payments, anomalies, and internal verification exceptions',
      },
      {
        label: 'Bank Reconciliation',
        path: '/audit/bank-reconciliation',
        icon: Landmark,
        moduleLabel: 'Auditing, Assurance & Taxation',
        description: 'Bank statement vs ledger matching and discrepancy resolution',
      },
      {
        label: 'GST & Compliance',
        path: '/audit/gst',
        icon: GitCompare,
        moduleLabel: 'Auditing, Assurance & Taxation',
        description: 'Sample GSTR-2B vs purchase register reconciliation and filing calendar',
      },
      {
        label: 'Audit Trail',
        path: '/audit/trail',
        icon: History,
        moduleLabel: 'Auditing, Assurance & Taxation',
        description: 'Chronological record of accounting, audit, and system actions',
      },
    ],
  },
  {
    id: 'advisory',
    label: 'Advisory',
    items: [
      {
        label: 'Health & Risk Engine',
        path: '/advisory/health',
        icon: Activity,
        moduleLabel: 'Financial & Business Advisory',
        description: '5-pillar health scoring and explainable multi-module risk diagnostics',
      },
      {
        label: 'Budgets & Working Capital',
        path: '/advisory/budgets',
        icon: PieChart,
        moduleLabel: 'Financial & Business Advisory',
        description: 'Budget vs actual tracking, AR/AP ageing, and working capital metrics',
      },
      {
        label: 'Forecast & Scenarios',
        path: '/advisory/scenarios',
        icon: BarChart3,
        moduleLabel: 'Financial & Business Advisory',
        description: 'Illustrative revenue, expense, and cash flow scenario projections',
      },
    ],
  },
  {
    id: 'intelligence',
    label: 'Intelligence',
    items: [
      {
        label: 'AI Financial Advisor',
        path: '/advisor',
        icon: Sparkles,
        moduleLabel: 'Intelligence',
        description: 'Plain-language Q&A grounded in verified business summaries',
      },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    items: [
      {
        label: 'Business Profile',
        path: '/settings',
        icon: Building2,
        moduleLabel: 'Settings',
        description: 'Entity identity, GSTIN details, fiscal configuration, and demo controls',
      },
    ],
  },
  {
    id: 'support',
    label: 'Help & Reference',
    items: [
      {
        label: 'Help Center',
        path: '/help',
        icon: HelpCircle,
        moduleLabel: 'Knowledge Base',
        description: 'Financial glossary, calculation formulas, and module guides',
      },
    ],
  },
];

export const ALL_NAV_ITEMS: NavItem[] = NAVIGATION_GROUPS.flatMap((group) => group.items);

export function findNavItemByPath(pathname: string): NavItem {
  return ALL_NAV_ITEMS.find((item) => item.path === pathname) ?? ALL_NAV_ITEMS[0];
}
