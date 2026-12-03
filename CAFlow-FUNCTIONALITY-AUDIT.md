# CAFlow — Comprehensive Functionality & Controls Matrix
**Document Version:** 1.0.0  
**Phase:** Phase 1 — Plan Mode  
**Date:** November 27, 2026  
**Status:** COMPLETE AUDIT MATRIX

---

## 1. Complete Functionality Audit Matrix

| Route / Module | Component / Control | Current Status | Backend / State Binding | Required Action |
|---|---|---|---|---|
| **Topbar** | Business Switcher Dropdown | Working | AppStateContext (`setActiveBusinessId`) | Retain; works across Sharma Mfg & Nanda Retail |
| **Topbar** | FY Selector Dropdown | Working | AppStateContext (`setFinancialYear`) | Retain; updates FY reporting period |
| **Topbar** | Role Switcher Dropdown | Working | AppStateContext (`setRole`) | Retain; switches Owner/Accountant/Reviewer |
| **Topbar** | Search Button (`Ctrl+K`) | Working | `SearchModal.tsx` | Retain; searches pages and records |
| **Topbar** | Notification Bell Button | Working | `NotificationPanel.tsx` | Retain; opens drawer and marks read |
| **Topbar** | "API Live" / "Local State" Pill | Working | `apiClient.ts` / `AuthService` | Retain; dynamic status indicator |
| **Topbar** | "Demo" Badge | Unnecessary | Static UI badge | **Remove** to ensure clean professional look |
| **Dashboard** | "Add Transaction" Button | Working | `QuickActionModals.tsx` -> AppStateContext / API | Retain; saves transaction & dispatches API |
| **Dashboard** | "Create Invoice" Button | Working | `QuickActionModals.tsx` -> AppStateContext / API | Retain; creates invoice with 18% GST & ledger sync |
| **Dashboard** | "Upload CSV" Button | Working | `QuickActionModals.tsx` -> AppStateContext / API | Retain; validates CSV headers & imports rows |
| **Dashboard** | "View Reports" Button | Working | React Router -> `/accounting/reports` | Retain |
| **Dashboard** | 4 KPI Cards | Working | AppStateContext (`dataset.kpis`) | Refine styling; remove excessive borders |
| **Dashboard** | Revenue vs Cash Flow Chart | Working | `RevenueCashFlowChart.tsx` | Add period toggle (6M / 12M) |
| **Dashboard** | Financial Health Card | Working | AppStateContext (`dataset.healthScore`) | Remove internal "Demo Data" badge |
| **Dashboard** | "Priority Attention & Exceptions" | Partially Working | AppStateContext (`dataset.riskFindings`) | Filter to top 3-4 actionable items with rupee impact |
| **Dashboard** | Recent Transactions Search | Working | Local component state | Retain |
| **Dashboard** | Recent Transactions Tabs | Working | Local component state | Retain |
| **Transactions** | Summary Strip (Billed/Collected/Overdue) | Working | Computed from `dataset.invoices` | Remove "(Demo)" from card label |
| **Transactions** | Transactions/Invoices Tab Switch | Working | Local state | Retain |
| **Transactions** | Transaction Search & Type Filter | Working | Local state filter | Retain |
| **Transactions** | Transaction Row Click -> Modal | Working | Local state `selectedTxn` | Polish voucher details drawer |
| **Transactions** | Invoice Row Click -> Modal | Working | Local state `selectedInvoice` | Polish voucher details drawer |
| **Transactions** | Invoice Modal "Mark Paid" Button | Working | AppStateContext (`markInvoicePaid`) | Retain; posts receipt & updates bank balance |
| **Transactions** | Customer Invoices Status Filter | Missing | N/A | **Add** status filter tabs (`ALL`, `UNPAID`, `OVERDUE`, `PAID`) |
| **Chart of Accounts** | Debits == Credits Check Banner | Working | Computed from `dataset.accounts` | Retain; verifies ₹2,42,00,000 balance |
| **Chart of Accounts** | "Post Journal Entry" Button | Working | `QuickActionModals.tsx` | Validates Debits == Credits before posting |
| **Chart of Accounts** | Account Categories List | Working | Rendered from `dataset.accounts` | Add plain-language tooltips for Debit/Credit |
| **Financial Statements** | P&L / Balance Sheet / Cash Flow Tabs | Working | Local tab state | Retain; updates dynamically |
| **Financial Statements** | "Export CSV" Button | Partially Working | Mock alert placeholder | **Fix**: Implement real client-side CSV download |
| **Audit & Exceptions** | Severity Filter Tabs | Working | Local tab state | Retain |
| **Audit & Exceptions** | "Attach Evidence / Update Status" Button | Working | Modal -> AppStateContext / API | Retain; logs audit note and updates score |
| **Bank Reconciliation** | Match / Unmatch Button | Working | AppStateContext (`toggleBankReconStatus`) | Remove "Demo Action" header; polish table |
| **GST & Compliance** | "Mark Prepared / Reopen" Button | Working | AppStateContext (`toggleComplianceStatus`) | Retain; updates statutory compliance calendar |
| **GST & Compliance** | Vendor Notice Generation | Missing | N/A | **Add** vendor follow-up modal for At-Risk ITC |
| **Audit Trail** | Search & Module Filters | Working | Local state filter | Retain |
| **Audit Trail** | Export Audit Trail Button | Missing | N/A | **Add** real CSV export for audit trail |
| **Health & Risk Engine** | 5-Pillar Score Gauges | Working | AppStateContext (`dataset.healthScore`) | Refine into interactive drilldown |
| **Health & Risk Engine** | 5-Part Diagnostic Cards | Working | AppStateContext (`dataset.riskFindings`) | Elevate to unified Financial Intelligence view |
| **Budgets & Working Capital** | Departmental Budget Variance Table | Working | Rendered from `dataset.budgets` | Highlight >10% overspent departments |
| **Budgets & Working Capital** | AR / AP Ageing Buckets | Working | Rendered from `dataset.ageing` | Retain |
| **Forecast & Scenarios** | Growth & Inflation Sliders | Working | Local slider state | Retain; recalculates cash positions |
| **Forecast & Scenarios** | Scenario Toggle Buttons (Base/Opt/Cons) | Working | Local scenario state | Retain; presets slider values |
| **AI Financial Advisor** | Question Submission & Suggestions | Working | `generateMockAdvisorReply` | Refine UI; remove "simulated/mock" badges |
| **Business Profile** | Profile Edit Form | Working | AppStateContext (`updateActiveBusiness`) | Retain |
| **Business Profile** | Reset Demo State Button | Working | AppStateContext (`resetDemoState`) | Move to discreet secondary position |
| **Help Center** | Searchable Glossary & Module Guides | Working | Local filter state | Retain; ensure consistent definitions |

---

## 2. P0 Functional Issues Addressed in Plan

1. **Implement Real CSV Export**:
   - Create a clean client-side utility `exportToCSV(filename, data, headers)` and connect it to Financial Statements (`/accounting/reports`) and Audit Trail (`/audit/trail`).
2. **Add Customer Invoice Status Filtering**:
   - Add status pill filters (`ALL`, `UNPAID`, `OVERDUE`, `PAID`) on `/accounting/transactions` so users can isolate overdue receivables in one click.
3. **Actionable At-Risk ITC**:
   - Provide a "Generate Vendor Notice" action on `/audit/gst` for invoices missing in GSTR-2B.
4. **Remove Unprofessional Demo Badges**:
   - Strip amateur "Demo Data", "Demo Environment", and "Demo Action" badges across all 14 screens while preserving complete seeded business datasets.
5. **Unified Financial Intelligence Experience**:
   - Anchor the product differentiation on an integrated problem-to-action engine linking issues, rupee exposure, supporting vouchers, and corrective steps.
