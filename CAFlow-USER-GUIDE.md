# CAFlow — Comprehensive Operations Manual & User Guide

**Version**: 1.0.0 (Production Architecture Edition)  
**Target Audience**: Business Owners (MSMEs), Operations Managers, Bookkeepers, Internal Accountants, and Reviewing Chartered Accountants (CAs).  
**Application Scope**: Client-Side Financial Management, Continuous Internal Control Verification, Compliance Preparation, and Business Advisory.

---

## 1. Product Introduction

### 1.1 What is CAFlow?
**CAFlow** is a modern, unified financial management and audit preparation platform purpose-built for Indian micro, small, and medium enterprises (MSMEs). It bridges the operational divide between everyday commercial transactions (sales, purchases, vendor payouts), formal double-entry accounting, internal audit risk detection, and forward-looking financial advisory.

Unlike conventional accounting packages that merely record historical ledger entries, CAFlow continuously analyzes transactional data to detect anomalies (such as duplicate payments or GST credit mismatches) and provides explainable diagnostics on solvency and liquidity risks.

### 1.2 Who Should Use It?
CAFlow is engineered for three primary personas collaborating on the same financial data:
1. **Business Owners (e.g., Rajesh Sharma)**: Need high-level executive clarity on revenue, net profit versus actual bank liquidity, working capital health, and critical operational risks without getting lost in debit/credit mechanics.
2. **Accountants (e.g., Priya Verma)**: Need reliable tools for daily billing, expense classification, double-entry journal vouchers, bank statement reconciliation, and CSV statement ingestion.
3. **Reviewing Chartered Accountants / Auditors (e.g., CA Ananya Rao)**: Require read-only oversight to verify trial balances, review automated anomaly findings, inspect tamper-evident audit trails, and prepare compliance working papers prior to statutory filing.

### 1.3 Core Business Problems Solved
- **The Accrual vs. Cash Disconnect**: Many profitable MSMEs experience severe cash crunches because sales invoices are recorded as revenue while cash remains trapped in overdue receivables. CAFlow highlights this distinction on every key screen.
- **Hidden Internal Audit & Cash Leakage**: Split payments below approval limits, duplicate invoices paid to vendors, and missing receipts often go unnoticed until annual audits. CAFlow detects these automatically.
- **GST Input Tax Credit (ITC) Loss**: If a supplier fails to file GSTR-1 or enters an incorrect invoice number, the buyer cannot claim ITC under Section 16(2)(aa) of the CGST Act. CAFlow reconciles internal purchase registers against auto-drafted GSTR-2B data to flag at-risk tax credits early.
- **Fragmented Financial Workflow**: Unifies day-to-day bookkeeping, bank reconciliation, exception review, and 90-day cash forecasting into one coherent interface.

### 1.4 The Three Foundational Modules
1. **Module A — Accounting & Reporting**: Handles the foundational double-entry chart of accounts, general ledger, sales invoices, purchase bills, bank vouchers, trial balance integrity, and automated financial statements (Profit & Loss, Balance Sheet, Cash Flow).
2. **Module B — Auditing, Assurance & Taxation**: Automates internal verification routines, duplicate payment detection, bank reconciliation against ledger account 1010, sample GSTR-2B matching, and an immutable audit trail.
3. **Module C — Financial & Business Advisory**: Computes an objective 5-pillar Financial Health Score (0–100), monitors departmental budget variances, analyzes receivables/payables ageing cycles, and models 90-day scenario projections.

### 1.5 How the Modules Work Together
The three modules share a single source of truth (`AppStateContext`). When an invoice is created in Module A:
- Accounts Receivable balances increase in the General Ledger.
- The working capital and DSO metrics in Module C update dynamically.
- The Financial Health Score recalculates its Receivables Pillar.
- If the invoice becomes overdue beyond 30 days, Module B surfaces a risk alert, and an event is appended to the Audit Trail.

---

## 2. Application Navigation & Global Controls

### 2.1 Sidebar Navigation
The left-hand sidebar organizes the platform into logical functional sections:
- **Overview**:
  - `Dashboard` (`/`): Executive pulse, 4 core KPIs, health score, priority attention queue, and recent transaction activity.
- **Accounting & Reporting (Module A)**:
  - `Transactions & Invoices` (`/accounting/transactions`): Day-to-day income, expenses, purchase bills, customer invoices, and CSV import.
  - `Chart of Accounts & Ledger` (`/accounting/ledger`): Multi-tier account hierarchy, live trial balance balance check, and itemized journal vouchers.
  - `Financial Statements` (`/accounting/reports`): Accrual Profit & Loss, Balance Sheet, and Operating Cash Flow statements with CSV export.
- **Auditing, Assurance & Taxation (Module B)**:
  - `Audit & Exceptions` (`/audit/exceptions`): Continuous anomaly detection queue, 5-part explainable risk analysis, and evidence resolution.
  - `Bank Reconciliation` (`/audit/bank-reconciliation`): HDFC Current Account statement matching against Ledger 1010.
  - `GST & Compliance` (`/audit/gst`): Purchase register vs GSTR-2B matching, at-risk ITC tracking, and statutory calendar.
  - `Audit Trail` (`/audit/trail`): Tamper-evident chronological activity timeline.
- **Financial & Business Advisory (Module C)**:
  - `Health & Risk Engine` (`/advisory/health`): 5-pillar health scoring breakdown and multi-module risk diagnostics.
  - `Budgets & Working Capital` (`/advisory/budgets`): Departmental budget tracking, receivables/payables ageing buckets, and DSO/DPO metrics.
  - `Forecast & Scenarios` (`/advisory/scenarios`): 90-day cash projections under Base, Optimistic, and Conservative assumptions.
- **Intelligence**:
  - `AI Financial Advisor` (`/advisor`): Simulated conversational advisor grounded in verified financial summaries.
- **Settings & Support**:
  - `Business Profile` (`/settings`): Entity configuration, GSTIN, PAN, and demo state reset.
  - `Help Center` (`/help`): Searchable financial glossary, status dictionary, and FAQs.

### 2.2 Topbar Global Controls
- **Business Selector**: Dropdown allowing instant switching between active business entities (e.g., *Sharma Manufacturing* and *Nanda Retail*). Datasets swap completely without data bleed.
- **Financial Year Selector**: Displays the active fiscal period (e.g., `FY 2026–27`). Note: In this version, fiscal year selection acts as an active reporting scope filter.
- **Global Search (`Cmd+K`)**: Opens a keyboard-navigable search modal to jump to any page or filter records.
- **Notifications Panel**: Bell icon indicating unread system alerts, with options to mark individual alerts or all alerts as read.
- **Role Persona Switcher**:
  - `OWNER (Rajesh Sharma)`: Full administrative rights; can create invoices, post transactions, and resolve audit findings.
  - `ACCOUNTANT (Priya Verma)`: Operational accounting privileges; can issue invoices, post vouchers, and execute bank reconciliation.
  - `REVIEWER (CA Ananya Rao)`: Read-only governance mode; cannot alter books or issue invoices; focuses on exception review and audit trail validation.

---

## 3. Dashboard In-Depth Explanation

The Dashboard answers four fundamental questions within seconds:
1. *Which business is being viewed?* (Entity header)
2. *How is the business performing?* (Financial Overview & Analytical Charts)
3. *What needs immediate attention?* (Priority Risk Alerts)
4. *What should the user do next?* (Quick Actions & Direct Queue Links)

### 3.1 Financial Overview KPIs

#### A. Total Revenue
- **Meaning**: Total gross sales value recognized on an accrual basis during the active fiscal period.
- **Data Source**: Aggregated from all recognized sales invoices in `dataset.invoices`.
- **Calculation / Formula**:
  $$\text{Total Revenue} = \sum \text{Sales Invoices (taxable value)}$$
- **Period Covered**: August 1, 2026 – November 30, 2026 (FY 2026–27 to date).
- **Business Owner Takeaway**: Indicates commercial top-line billing volume. Does not indicate how much cash has actually been deposited into the bank.

#### B. Net Profit
- **Meaning**: The net income earned after subtracting all recognized operating expenses, cost of goods sold, logistics, and administrative overheads from revenue.
- **Data Source**: Derived from `dataset.monthlyCashFlow` and general ledger expense accounts.
- **Calculation / Formula**:
  $$\text{Net Profit} = \text{Total Revenue} - \text{Total Operating Expenses}$$
- **Period Covered**: August 1, 2026 – November 30, 2026.
- **Business Owner Takeaway**: Measures true profitability. A healthy net profit is necessary for solvency, but profit alone cannot pay bills if collections lag behind.

#### C. Cash & Bank
- **Meaning**: The immediate liquid money available across physical cash in hand and commercial current accounts.
- **Data Source**: Sum of General Ledger Account `1000` (Cash in Hand) and Account `1010` (HDFC Current Account).
- **Calculation / Formula**:
  $$\text{Cash \& Bank} = \text{Balance}(\text{Acc } 1000) + \text{Balance}(\text{Acc } 1010)$$
- **Period Covered**: As of current date.
- **Business Owner Takeaway**: Your true immediate liquidity buffer. If this drops below monthly payroll and vendor obligations, immediate financing or collection is required.

#### D. Receivables
- **Meaning**: Total unpaid money legally owed by customers for goods or services delivered on credit.
- **Data Source**: Sum of outstanding balances across all invoices in `dataset.invoices` where status is `UNPAID`, `PARTIAL`, or `OVERDUE`.
- **Calculation / Formula**:
  $$\text{Receivables} = \sum (\text{Invoice Total} - \text{Amount Paid})$$
- **Period Covered**: Cumulative open book debt.
- **Business Owner Takeaway**: Cash that belongs to your business but is currently held by your customers. High receivables strain working capital.

### 3.2 Analytical Split: Performance vs Health

#### Revenue & Operating Cash Flow Chart
- Displays monthly comparative bars for Revenue and Expenses alongside an overlaid line for **Operating Cash Flow**.
- **Crucial Distinction**: In October and November 2026, while Accrual Net Profit was positive, Operating Cash Flow dipped significantly due to customer collection delays. This visual alert warns management of impending liquidity shortfalls before they become critical.

#### Financial Health Score Card
- A deterministic 0–100 index evaluated from five pillars:
  1. **Cash Flow Health (25 pts)**: Evaluates whether operating cash flow is positive and whether cash reserves exceed ₹25,00,000.
  2. **Profitability (20 pts)**: Evaluates net margin percentage (>20% earns full marks; <5% incurs severe deductions).
  3. **Receivables (20 pts)**: Penalizes overdue receivables exceeding 10% of total book debt.
  4. **Compliance & Audit (20 pts)**: Deducts points for open critical exceptions and unreconciled bank statement entries.
  5. **Expenses & Budgets (15 pts)**: Deducts points for departmental budget overruns (e.g., Freight & Logistics).
- **Risk Classifications**:
  - `Low Risk` ($\ge 80$ pts): Healthy solvency, solid liquidity, minimal audit findings.
  - `Moderate Risk` ($60 - 79$ pts): Minor budget variances or timing delays; manageable.
  - `Elevated Risk` ($40 - 59$ pts): Noticeable working capital strain or duplicate payment risks.
  - `Critical Risk` ($< 40$ pts): Imminent cash deficit, large overdue book debt, or significant unresolved audit exceptions.

### 3.3 Priority Attention & Exceptions
- Selects the top 3–4 unresolved anomalies from Module B and presents them as actionable cards.
- Provides a one-click direct link to the full Audit & Exceptions queue (`/audit/exceptions`).
- Displays a green confirmation badge when all exceptions have been resolved.

### 3.4 Recent Transactions Table
- Provides an immediate feed of recent ledger entries with category badges, status indicators, right-aligned tabular amounts, and quick search/filter controls.

---

## 4. Accounting & Financial Reporting (Module A)

### 4.1 Transactions & Invoices Workflow (`/accounting/transactions`)
- **Add Transaction**: Opens a modal to record an expense, vendor payment, customer receipt, or purchase bill. Checks role permissions (Reviewer is read-only), validates positive INR amounts, assigns unique reference vouchers, and appends an audit log.
- **Create Customer Invoice**: Calculates 18% GST automatically, generates itemized due dates, updates Accounts Receivable, and displays customer GSTIN.
- **Mark as Paid**: One-click settlement action on open invoices that updates paid amounts, adjusts invoice status to `PAID`, and logs the collection.
- **Functional In-Browser CSV Importer**:
  - User selects or drags any `.csv` bank or transaction feed.
  - The client-side parser validates required headers (`Date`, `Reference`, `Party/Narration`, `Category`, `Type`, `Amount`).
  - Previews parsed rows and flags row-level errors (invalid date format, zero or negative amounts).
  - Performs **duplicate detection** against existing ledger references (e.g. flagging `TXN-101`).
  - Allows one-click commit of all valid records directly into the active session ledger with full audit logging.
  - Includes a "Load Sample Bank Feed" shortcut for instantaneous demonstration.

### 4.2 Chart of Accounts & General Ledger (`/accounting/ledger`)
- Organizes accounts across the 5 standard accounting categories:
  1. `ASSET` (Codes 1000–1999): Cash in Hand, HDFC Current Account, Accounts Receivable, Inventory. Normal Balance: **Debit**.
  2. `LIABILITY` (Codes 2000–2999): Accounts Payable, GST Output Liability. Normal Balance: **Credit**.
  3. `EQUITY` (Codes 3000–3999): Owner's Capital, Retained Earnings. Normal Balance: **Credit**.
  4. `INCOME` (Codes 4000–4999): Operating Revenue, Scrap Sales. Normal Balance: **Credit**.
  5. `EXPENSE` (Codes 5000–5999): Raw Material Purchases, Freight & Logistics, Utilities, Salaries. Normal Balance: **Debit**.
- **Double-Entry Trial Balance Check**: An automated verification bar at the top calculates total debit balances and total credit balances across all active accounts. In CAFlow, Total Debits mathematically equal Total Credits (₹25,85,000 for Sharma Manufacturing).
- **Journal Entries Tab**: Displays itemized double-entry vouchers (e.g., `JV-001`, `JV-002`) proving that every transaction maintains balanced debits and credits.

### 4.3 Financial Statements (`/accounting/reports`)
- **Profit & Loss (Income Statement)**: Calculates Gross Revenue, Operating Expenses by department, Operating Profit, and Net Profit.
- **Balance Sheet**: Strictly enforces the fundamental accounting identity:
  $$\text{Total Assets} = \text{Total Liabilities} + \text{Total Equity}$$
- **Cash Flow Statement**: Categorizes cash flows from Operations (reconciling net profit with working capital timing), Investing, and Financing.
- **Period Filter**: Allows switching between full fiscal year, quarterly, and monthly views.
- **Export CSV & Print**: Allows downloading raw statement lines as structured CSV files or triggering browser print styling.

---

## 5. Auditing, Assurance & Taxation (Module B)

### 5.1 Continuous Audit & Exceptions Engine (`/audit/exceptions`)
CAFlow runs background verification rules across all entered vouchers:
- **Duplicate Payment Detection**: Detects multiple payments issued to the same vendor with identical or near-identical amounts within a short time window (e.g., `PAY-201` and `PAY-202` both paying ₹12,000 to Bharat Steel Traders).
- **Split Payments / Threshold Evasion**: Flags multiple sub-threshold payments designed to bypass senior management authorization limits.
- **Missing Supporting Documentation**: Identifies transactions lacking tax invoice references or vendor PAN/GSTIN details.

#### 5-Part Explainable Risk Model
Every flagged exception features a structured diagnosis:
1. **What happened?**: Objective factual summary of the vouchers involved.
2. **What is wrong?**: The accounting or control rule violated.
3. **Why does it matter?**: Immediate business or financial exposure (e.g., double cash drain).
4. **What could happen next?**: Regulatory penalty, vendor dispute, or audit qualification.
5. **What to do**: Concrete recommended remediation steps.

#### Resolution Workflow
Users can select an exception, review the linked records, input an **Audit Evidence Note** (e.g., "Vendor issued credit note CN-882 for reversal"), and update the status to `RESOLVED` or `DISMISSED`. Resolving an exception immediately updates the Financial Health Score and records an immutable log in the Audit Trail.

### 5.2 Bank Statement Reconciliation (`/audit/bank-reconciliation`)
- Compares external bank statement lines against internal Ledger Account `1010` (HDFC Current Account).
- Automatically calculates:
  - Book Bank Balance (₹1,70,000.00)
  - Bank Statement Balance
  - Net Unmatched Difference (e.g., unrecorded ₹6,400 electricity utility debit)
- Allows matching and unmatching of statement lines with instant recalculation of unreconciled totals.

### 5.3 GST & Compliance Reconciliation (`/audit/gst`)
- Cross-references internal Purchase Registers against sample auto-drafted **GSTR-2B** data.
- Detects:
  - `MATCHED`: Invoice numbers, GSTINs, and tax amounts match. ITC claim is safe.
  - `AMOUNT_MISMATCH`: Supplier reported a lower taxable amount in GSTR-1 than internal books.
  - `MISSING_IN_2B`: Supplier has not filed GSTR-1; buyer risks 100% ITC disallowance under Section 16(2)(aa).
- Tracks at-risk ITC (₹36,000 for Sharma Manufacturing) and includes a statutory filing calendar.

### 5.4 Audit Trail (`/audit/trail`)
- Maintains an append-only, tamper-evident log of all system actions.
- Records exact timestamp, acting user persona, module origin, related record ID, and detailed description.

---

## 6. Financial & Business Advisory (Module C)

### 6.1 Health & Risk Engine (`/advisory/health`)
- Provides an executive view of the 5-pillar health score.
- Displays quantified exposure across all detected operational findings.

### 6.2 Budgets & Working Capital (`/advisory/budgets`)
- **Departmental Budget Variance**: Compares allocated monthly budgets against actual expenses. For example, flags that *Freight & Logistics* spent ₹82,500 against a ₹66,000 budget (125% utilization, incurring a ₹16,500 budget overrun).
- **Working Capital Analysis**:
  - Net Working Capital: Current Assets minus Current Liabilities.
  - **DSO (Days Sales Outstanding)**:
    $$\text{DSO} = \left(\frac{\text{Total Open Receivables}}{\text{Period Revenue}}\right) \times 122\text{ days}$$
    Benchmark: $\le 35$ days. (Current: 44 days — indicates sluggish customer collections).
  - **DPO (Days Payable Outstanding)**:
    $$\text{DPO} = \left(\frac{\text{Total Open Payables}}{\text{Cost of Goods Sold}}\right) \times 122\text{ days}$$
    Benchmark: 45–60 days. (Current: 52 days — healthy supplier credit management).
- **Receivables & Payables Ageing**: Categorizes book debts into 0–30 days, 31–60 days, 61–90 days, and 90+ days.

### 6.3 90-Day Cash Forecast & Scenario Analysis (`/advisory/scenarios`)
- Models cash trajectory over the next 90 days across three scenarios:
  1. **Base Scenario**: Historical baseline without management intervention.
  2. **Optimistic Scenario**: Models accelerated debt recovery and expense cuts.
  3. **Conservative Scenario**: Models delayed collections and tightening liquidity.
- **Interactive Levers**: Users can adjust overdue debt recovery percentage (0% to 100%) and freight expense savings percentage (0% to 50%) via sliders to preview instant cash impact.

---

## 7. AI Financial Advisor (`/advisor`)

### 7.1 Architecture & Grounding
- The AI Financial Advisor is a **simulated intelligence interface** in this release.
- It operates strictly on verified local data extracted from `dataset` (revenue figures, overdue invoices, budget overruns, and exception codes).
- It clearly separates:
  - **Verified Facts**: Verifiable numbers directly queried from the active ledger.
  - **Simulated Advisory Interpretation**: Pragmatic recommendations tailored to MSME operators.
- **No External API Calls**: The interface is fully functional locally without sending data to external LLMs or third-party cloud servers.

### 7.2 Example Queries Supported
- *"Why is our cash flow negative when we made a net profit?"*
- *"Which customer invoices are overdue and what should we do?"*
- *"Why is our freight expense over budget?"*
- *"What is our GST Input Tax Credit risk this month?"*

---

## 8. Complete Status & Tag Glossary

| Exact Label | Visual Tone | Module Origin | Plain-English Meaning | Underlying Cause | User Action Required | Data Nature |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **OPEN** | Critical (Red) | Audit & Exceptions | An unresolved anomaly detected by automated internal control rules. | Duplicate payment, split transaction, or missing supporting voucher. | Inspect linked vouchers, attach evidence note, and update status. | Calculated |
| **UNDER_REVIEW** | Warning (Amber) | Audit & Exceptions | Exception currently undergoing active internal investigation. | Marked by accountant or reviewer while awaiting counterparty confirmation. | Contact vendor or obtain revised invoice/credit note. | Manually Selected |
| **RESOLVED** | Success (Green) | Audit & Exceptions | Exception cleared and verified with an attached audit note. | User confirmed credit note, adjustment voucher, or refund. | None. Item is moved to resolved status and health score is restored. | Manually Selected |
| **DISMISSED** | Neutral (Slate) | Audit & Exceptions | Anomaly investigated and determined to be an intentional business exception. | Reviewer confirmed transaction was valid despite triggering rule. | Audit note required. Retained in audit trail for statutory transparency. | Manually Selected |
| **MATCHED** | Success (Green) | Bank / GST Recon | Book record ties out exactly with external statement (Bank or GSTR-2B). | Reference, dates, and amounts match external records. | Verified. No further action needed. | Calculated / Toggled |
| **UNMATCHED** | Critical (Red) | Bank Recon | Bank statement entry lacks a corresponding voucher in General Ledger Account 1010. | Direct bank debit/charge not yet entered into accounting books. | Post a corresponding payment or expense voucher in Transactions. | Calculated / Toggled |
| **AMOUNT_MISMATCH** | Critical (Red) | GST Recon | Internal purchase invoice amount differs from supplier's GSTR-1 filing. | Supplier filed a different taxable amount or tax rate. | Request supplier to amend invoice in their next GSTR-1 return. | Calculated |
| **MISSING_IN_2B** | Warning (Amber) | GST Recon | Purchase invoice in books is completely missing from supplier GSTR-2B. | Vendor failed to file GSTR-1 before statutory cut-off date. | Issue vendor dunning notice and withhold payment until filing appears. | Calculated |
| **POSTED** | Neutral (Slate) | Transactions | Voucher has been permanently posted to the active general ledger. | Entered via Add Transaction or CSV Ingestion. | Available for bank reconciliation and audit review. | System Assigned |
| **PAID** | Success (Green) | Invoices & Bills | Invoice or bill has been fully settled; balance due is zero. | Customer payment recorded or marked paid. | Accounts receivable updated. | User / Calculated |
| **PARTIAL** | Warning (Amber) | Invoices & Bills | A portion of the invoice has been received, but an outstanding balance remains. | Partial collection received against invoice. | Follow up for remainder before credit due date. | Calculated |
| **UNPAID** | Neutral (Slate) | Invoices & Bills | Invoice issued but no payment received yet; credit period active. | Goods delivered with open credit term. | Monitor until due date. | Calculated |
| **OVERDUE** | Critical (Red) | Invoices & Bills | Invoice remains unpaid after contractual due date has elapsed. | Customer delayed payment past 30 days. | Trigger automated payment reminder or collection call. | Calculated |
| **FLAGGED** | Warning (Amber) | Transactions | Transaction voucher is linked to an open audit exception. | Transaction reference matches an active risk finding. | Inspect in Audit & Exceptions queue. | Calculated |
| **HEALTHY** | Success (Green) | Health Engine | Health pillar scored $\ge 80\%$ of its maximum allocated points. | Operating metrics satisfy safety thresholds. | Maintain current operating discipline. | Calculated |
| **MODERATE** | Warning (Amber) | Health Engine | Health pillar scored between $55\%$ and $79\%$ of maximum points. | Minor variance detected (e.g. mild budget overrun or slight DSO increase). | Review underlying cost driver. | Calculated |
| **AT_RISK** | Critical (Red) | Health Engine | Health pillar scored below $55\%$ of maximum points. | Material deficiency (negative cash flow, high overdue debt, or open audit risk). | Implement immediate remediation. | Calculated |
| **Demo Data** | Brand (Blue) | Global Header | Visual indicator that active data is part of the local demonstration sandbox. | System demo environment active. | Treat figures as illustrative demo metrics. | Static System Tag |

---

## 9. Button & Interactive Action Reference

| Button / Control Label | Location | Purpose & Action | Post-Click Behavior | State Mutation | Mode |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Add Transaction** | Dashboard / Transactions | Opens modal to record a new business voucher (Expense, Bill, Receipt, Payment). | Appends record to `dataset.transactions`, updates KPIs, logs audit event. | Yes (Local State) | Functional |
| **Create Invoice** | Dashboard / Transactions | Opens modal to issue a customer invoice with automated 18% GST calculation. | Appends invoice to `dataset.invoices`, increments receivables, logs audit event. | Yes (Local State) | Functional |
| **Upload CSV** | Dashboard / Transactions | Opens the local CSV ingestion modal. | Allows selecting `.csv` file or loading sample bank feed, parses and validates rows. | Opens Modal | Functional |
| **Import Valid Records** | Upload CSV Modal | Commits validated, non-duplicate CSV rows into the active ledger. | Ingests rows into `dataset.transactions`, increments audit log, closes modal. | Yes (Local State) | Functional |
| **View Reports** | Dashboard Header | Quick shortcut navigation button. | Navigates user to `/accounting/reports`. | Navigation Only | Functional |
| **Mark as Paid** | Transactions (Invoices) | One-click invoice collection settlement. | Updates invoice status to `PAID`, sets `paidPaise` to total, logs audit event. | Yes (Local State) | Functional |
| **Match / Unmatch** | Bank Reconciliation | Toggles reconciliation status of individual bank statement line items. | Flips status between `MATCHED` and `UNMATCHED`, recalculates difference. | Yes (Local State) | Functional |
| **Resolve Exception** | Audit & Exceptions Modal | Clears an audit exception with attached evidence note. | Updates finding status to `RESOLVED`, restores Health Score points, logs audit event. | Yes (Local State) | Functional |
| **Dismiss Exception** | Audit & Exceptions Modal | Marks an anomaly as an approved business variance. | Sets status to `DISMISSED`, logs audit justification. | Yes (Local State) | Functional |
| **Export CSV** | Financial Statements | Exports Profit & Loss, Balance Sheet, or Cash Flow rows as a `.csv` file. | Triggers browser download of formatted CSV file. | Client File Export | Functional |
| **Print / Save PDF** | Financial Statements | Triggers browser print dialog for statement lines. | Opens browser print window with print-optimized styles. | Browser Print | Functional |
| **Mark Prepared** | GST Compliance | Toggles preparation status of statutory compliance tasks. | Flips task status between `PENDING` and `COMPLETED`. | Yes (Local State) | Functional |
| **Reset Demo State** | Settings / Profile | Restores initial demo datasets for active entities. | Re-initializes `datasetsByBiz` from raw seed data. | Yes (Local State) | Functional |

---

## 10. Financial Terminology Glossary

- **Accrual Accounting**: The standard accounting method where revenue and expenses are recognized when earned or incurred, regardless of when cash actually changes hands.
- **Accounts Receivable (AR)**: Short-term asset representing money owed to the business by customers for goods delivered on credit.
- **Accounts Payable (AP)**: Short-term liability representing money the business owes to suppliers for raw materials or services delivered on credit.
- **Cash Flow**: The actual net movement of money into and out of the company’s bank accounts.
- **Days Sales Outstanding (DSO)**: The average number of days it takes for a company to collect payment from its customers after a sale. Lower numbers mean faster cash conversion.
- **Days Payable Outstanding (DPO)**: The average number of days the business takes to pay its trade vendors.
- **Double-Entry Bookkeeping**: Fundamental accounting discipline where every financial transaction has equal and offsetting debit and credit entries.
- **Input Tax Credit (ITC)**: Under Indian GST law, the tax a business pays on purchases that can be deducted from the tax it collects on sales, provided supplier filings reconcile in GSTR-2B.
- **General Ledger (GL)**: The complete master record of all financial accounts and balanced transactions of the enterprise.
- **Net Profit**: Revenue minus Cost of Goods Sold, operating overheads, logistics, and depreciation.
- **Working Capital**: Operating liquidity calculated as Current Assets minus Current Liabilities.

---

## 11. Demo Environment & Datasets

### 11.1 Demo Entities
CAFlow includes two fully populated Indian MSME business profiles:
1. **Sharma Manufacturing**: A light engineering auto-component manufacturer in Pune, Maharashtra (GSTIN `27AABCS1429B1Z1`). Features realistic operational challenges: high revenue, positive net profit, but negative November operating cash flow, overdue receivables, duplicate vendor payments, and unentered bank charges.
2. **Nanda Retail**: An apparel and consumer goods retail entity in Mumbai, Maharashtra (GSTIN `27AABCN8492C1Z4`). Features retail inventory cycles, point-of-sale customer receipts, and vendor supply agreements.

### 11.2 State Persistence & Demo Reset
- All data modifications (new invoices, transaction postings, CSV imports, exception resolutions) occur **locally in browser state** (`AppStateContext`).
- To revert to the initial baseline demo state, click **Reset Demo State** in Settings (`/settings`).
- Refreshing the browser or clearing browser cache will re-seed the demo environment.

---

## 12. Regulatory Boundaries & System Limitations

> [!IMPORTANT]
> **Statutory and Regulatory Boundaries**  
> CAFlow is an internal financial management, continuous verification, and audit preparedness software system.
> 1. **Not a Statutory Audit Certification**: CAFlow does not issue statutory audit reports, tax audit reports under Section 44AB of the Income Tax Act, or company audit certifications under the Companies Act, 2013.
> 2. **Not a Chartered Accountant Sign-Off**: The software does not replace the professional judgment, legal opinion, or certification of an independent practicing Chartered Accountant.
> 3. **Not a Direct Filing Portal**: CAFlow does not connect directly to the GSTN portal, MCA21 portal, or Income Tax e-filing portal. Returns must be filed through government portals.
> 4. **No Direct Banking API**: Bank statement reconciliation is performed locally using sample feeds or imported CSV files; it does not connect to live banking APIs.
> 5. **Simulated AI Intelligence**: The AI Financial Advisor generates grounded responses locally from mock rules; it is not connected to a live cloud LLM.

---

## 13. Frequently Asked Questions (FAQ)

**Q1: Why is Operating Cash Flow negative when Net Profit is positive?**  
*Answer*: This happens because CAFlow uses accrual accounting. Revenue is recognized the moment goods are invoiced, but if customers have not yet transferred funds into your bank account, your book profit increases while your actual bank balance decreases.

**Q2: What should I do if an invoice is marked OVERDUE?**  
*Answer*: Open `Transactions & Invoices`, navigate to the Invoices tab, and inspect the customer details. If the payment has been collected, click "Mark as Paid". If not, trigger collection follow-up or issue a statement of account.

**Q3: How do I resolve a duplicate payment alert?**  
*Answer*: Navigate to `Audit & Exceptions`, locate the duplicate payment finding (e.g. `PAY-201` and `PAY-202`), click on it, enter an audit explanation note detailing whether a credit note was obtained or refund received, and click "Resolve Exception".

**Q4: Can I import my actual HDFC or ICICI bank statement?**  
*Answer*: Yes! Click "Upload CSV" on the Dashboard or Transactions page. Select your bank CSV file with columns for Date, Description, Reference, and Amount. The in-browser parser will validate the rows, check for duplicates, and ingest valid transactions.

**Q5: How does the Reviewer role differ from Owner or Accountant?**  
*Answer*: The Reviewer role is read-only for books of account. A Reviewer can inspect general ledgers, trial balances, and audit trails, but cannot add transactions or issue invoices.

---

## 14. Complete 10-Step Operational Demo Walkthrough

Follow this step-by-step walkthrough to experience the complete CAFlow workflow:

1. **Step 1 — Open Executive Dashboard (`/`)**:
   - Inspect the welcome header (*Sharma Manufacturing*, *FY 2026–27*).
   - Review the 4 core KPIs: Total Revenue (₹14,80,000), Net Profit (₹2,68,000), Cash & Bank (₹2,28,000), and Receivables (₹3,75,000).
2. **Step 2 — Compare Profit vs Cash Flow**:
   - Scroll to the Revenue vs Cash Flow chart.
   - Observe how October and November cash flow dipped into negative territory despite positive accrual profit, signaling a working capital crunch.
3. **Step 3 — Inspect Financial Health Score**:
   - Observe the 74/100 Moderate Risk score.
   - Note deductions in Cash Flow Health (15/25 pts) and Compliance & Audit (14/20 pts).
4. **Step 4 — Investigate Priority Anomaly Alert**:
   - Under Priority Attention, click on the critical duplicate payment alert for Bharat Steel Traders (₹12,000).
5. **Step 5 — Review & Resolve Exception (`/audit/exceptions`)**:
   - In Audit & Exceptions, click on finding `EXC-DUP-01`.
   - Review the 5-part explainable analysis.
   - In the resolution box, type: `"Verified with vendor. Reversal credit note CN-882 received and accounted."`
   - Click **Resolve Exception**.
   - Notice the open exception count decreases and the Health Score recovers points.
6. **Step 6 — Perform Bank Reconciliation (`/audit/bank-reconciliation`)**:
   - Navigate to Bank Reconciliation in the sidebar.
   - Observe the unmatched ₹6,400 electricity debit line.
   - Click **Mark Matched** on verified entries to reconcile statement lines.
7. **Step 7 — Inspect GST Input Tax Credit (`/audit/gst`)**:
   - Navigate to GST & Compliance.
   - Note the ₹36,000 at-risk ITC caused by vendor non-filing in sample GSTR-2B.
8. **Step 8 — Verify Balanced Financial Statements (`/accounting/reports`)**:
   - Navigate to Financial Statements.
   - Inspect Profit & Loss, Balance Sheet (Assets = Liabilities + Equity), and Operating Cash Flow.
   - Click **Export CSV** to verify statement downloading.
9. **Step 9 — Import Statement via CSV**:
   - Click **Upload CSV** from the top action bar.
   - Click "Load Sample Bank Feed" to preview 5 realistic bank feed rows.
   - Note how the parser validates dates, calculates amounts, and flags the duplicate reference `TXN-101`.
   - Click **Import 4 Valid Records** and verify that they appear in the recent ledger feed.
10. **Step 10 — Consult the AI Financial Advisor (`/advisor`)**:
    - Navigate to AI Financial Advisor in the sidebar.
    - Click the prompt pill: *"Why is our cash flow negative when we made a net profit?"*
    - Review the structured reply separating verified accounting figures from simulated advisory recommendations.
