# CAFlow — Master Product & Technical Specification

> **Document Status:** Stage 1 Architecture & Implementation Blueprint (Pre-Implementation)
> **Workspace Inspected:** `C:\DCGC` (Greenfield Git repository on branch `main`, remote `https://github.com/MaitrikKaushik/CA_flow.git`; no pre-existing application source files)
> **Local Runtime Verified:** Node.js `v26.13.1`, npm `11.20.0`, MongoDB Windows Service (`MongoDB`, running locally), Docker `29.9.3`, Python `3.13.6` (`gh` CLI not installed)
> **Constraint Target:** 5-person engineering team · 4-hour MVP build · Production-grade SaaS architecture

---

## 1. Executive Summary

**CAFlow** is a deterministic financial management, internal assurance, and business advisory SaaS platform purpose-built for Indian MSMEs (Micro, Small, and Medium Enterprises)—retailers, traders, wholesalers, service providers, small manufacturers, and the finance professionals who advise them.

Most MSME tools split financial life into disconnected silos: bookkeeping in one tool, GST/bank checks in spreadsheets, and business decisions by gut feel. **CAFlow unifies three foundational pillars—Accounting & Financial Reporting (Module A), Auditing, Assurance & Taxation (Module B), and Financial & Business Advisory (Module C)—through a deterministic Financial Health & Risk Engine.**

Instead of merely recording transactions, CAFlow transforms verified ledger, bank, invoice, GST, and budget data into a **5-step explainable diagnosis**:
1. **What happened?**
2. **What is wrong?**
3. **Why does it matter?**
4. **What could happen next?**
5. **What should the business owner do?**

Every calculation—double-entry journal balancing, P&L, Balance Sheet, Cash Flow, duplicate payment detection, bank reconciliation, GSTR-2B reconciliation, budget variance, and health/risk scoring—runs **100% deterministically in the backend using integer paise (`1 INR = 100 paise`)**. The Gemini API is strictly isolated to **one optional feature: the AI Financial Advisor**, which explains verified backend figures in plain business language on explicit user demand and degrades gracefully when unavailable.

---

## 2. Product Vision

### Core Philosophy
> *"CAFlow doesn't just record what happened in your business. It helps you understand what happened, identify what needs attention, and decide what to do next."*

### Strategic Product Goals
1. **Trustworthy Financial Core:** Enforce strict double-entry accounting (`Total Debits === Total Credits`) and precision-safe INR arithmetic so financial statements tie out to the exact paisa.
2. **Continuous Pre-Audit Hygiene:** Catch duplicate supplier payments, unmatched bank debits, and GSTR-2B ITC mismatches continuously—months before an annual statutory audit or GST notice.
3. **Actionable Owner Clarity:** Translate accounting and compliance signals into working-capital, cash-runway, and margin insights any business owner can understand in 30 seconds.
4. **Strict Regulatory Integrity:** Operate transparently as a preparation, internal verification, and advisory assistance tool—never claiming statutory audit authority or automated tax filing.

---

## 3. Target Users and Problems

| User Segment | Typical Profile (Indian MSME) | Core Pain Points | How CAFlow Solves Them |
|---|---|---|---|
| **Small Business Owners / Founders** | Proprietor / Director running a ₹50L–₹25Cr turnover unit | "Sales are growing, why is my bank account empty?" Blind to overdue receivables, silent duplicate payouts, and budget leaks. | Health Score, Cash Runway, Receivables Ageing, and 5-part plain-language explanations of risks and next actions. |
| **Retailers, Traders & Wholesalers** | High invoice volume, thin margins, supplier credit cycles | Unreconciled UPI/NEFT bank entries, forgotten supplier credits, customer collection delays. | Fast CSV bank import + reconciliation, ageing buckets, duplicate payment alerts. |
| **Small Manufacturers** *(Primary Demo Persona)* | Raw material purchases, GST input credit, factory overheads, 30–60 day B2B credit | GSTR-2B mismatches risking ITC disallowance, freight/raw-material cost creep, cash trapped in B2B receivables. | GSTR-2B vs Purchase Register matching, Budget-vs-Actual category variance, working capital & DSO alerts. |
| **Service-Based Businesses** | Retainers, project milestones, payroll-heavy expenses | Unbilled or overdue client invoices, expense creep, unpredictable cash flow. | Receivables ageing, profitability margins, scenario forecasting. |
| **Accountants & Finance Professionals (Reviewers/CAs)** | In-house accountants, tax practitioners, consulting CAs | Clients send messy spreadsheets, missing bank explanations, duplicate entries, and unverified ITC claims. | Balanced general ledger, exception queue with evidence notes, audit trail, and audit-ready summary exports. |

---

## 4. Core Product Architecture

### High-Level Conceptual Flow

```mermaid
flowchart LR
    subgraph Inputs["Data Ingestion Layer"]
        M["Manual Entry (Invoices, Bills, Expenses, Journals)"]
        CSV["CSV Uploads (Bank Statements, GSTR-2B, Ledger)"]
        SEED["Seeded Demo Dataset (Sharma Manufacturing)"]
    end

    subgraph Core["Deterministic Backend Core (Integer Paise)"]
        MODA["Module A: Accounting & Reporting\n(CoA, Double-Entry Ledger, P&L, BS, CF)"]
        MODB["Module B: Auditing, Assurance & Tax\n(Duplicates, Bank Recon, GSTR-2B, Audit Trail)"]
        MODC["Module C: Financial & Business Advisory\n(Budgets, Working Capital, Scenarios)"]
        ENGINE["Financial Health & Risk Engine\n(0-100 Score + 5-Part Explainability)"]
    end

    subgraph OptionalAI["Optional AI Layer (Strict Isolation)"]
        GEMINI["AI Financial Advisor (Gemini API)\nExplains Verified Summaries Only"]
    end

    Inputs --> MODA
    MODA --> MODB
    MODA --> MODC
    MODA --> ENGINE
    MODB --> ENGINE
    MODC --> ENGINE
    ENGINE -->|Verified AdvisorContextDTO| GEMINI
```

### Mandatory Architectural Invariants
1. **Multi-Tenant Isolation:** Every business-owned document includes `businessId`, indexed and enforced at middleware/service boundaries.
2. **Deterministic Source of Truth:** All monetary quantities are stored and computed in **integer paise** (`number` validated as `Number.isSafeInteger`).
3. **Append-Only Accounting Integrity:** Posted journal entries cannot be mutated or silently deleted; corrections use explicit reversal journal entries plus an immutable `auditLogs` record.
4. **Zero-AI Core Operation:** Disabling `GEMINI_API_KEY` leaves 100% of Modules A, B, C, Health Engine, Reports, and Exports operational.

---

## 5. Three Foundational Modules

CAFlow preserves the distinct identity, navigation space, and domain depth of all three modules while linking them via shared ledger data and the Health Engine.

### Module A — Accounting & Financial Reporting
**Purpose:** Maintain accurate, balanced books of account and generate deterministic financial statements.

- **Chart of Accounts (CoA):** Five standard root account types (`ASSET`, `LIABILITY`, `EQUITY`, `INCOME`, `EXPENSE`) with normal balance rules (`DEBIT` normal for Asset/Expense; `CREDIT` normal for Liability/Equity/Income) and standard Indian MSME default accounts (`1000`–`5999`).
- **Double-Entry Bookkeeping & Journal Engine:** Every financial event (sales invoice, purchase bill, payment, receipt, manual journal, opening balance) generates a balanced `JournalEntry` (`sum(debits) === sum(credits)`).
- **Transaction Management:** Income, Expense, Customer Invoices (with line items, GST breakup, due dates, payment status), Supplier Bills, Payments, Receipts, and Bank Transaction records.
- **Expense Categorisation:** Deterministic rule-based categorisation (vendor mapping + keyword rules on bank/expense narration) with manual override.
- **General Ledger & Trial Balance:** Account-wise opening balance, period debits, period credits, closing balance.
- **Three Linked Financial Statements:**
  - **Profit & Loss (P&L):** Revenue, COGS/Direct Purchases, Gross Profit, Operating Expenses, Net Profit/Loss.
  - **Balance Sheet (BS):** Assets (Cash/Bank, AR, ITC Receivable, Fixed Assets) = Liabilities (AP, Output GST Payable, Accrued) + Equity (Capital, Retained Earnings, Current Period Net Profit).
  - **Cash Flow Statement (Indirect Method):** Net Profit + Working Capital adjustments (`-ΔAR`, `-ΔITC`, `+ΔAP`, `+ΔGST Payable`) + Investing + Financing = Net Change in Cash (`Opening Cash + Net Change === Closing Cash`).
- **Monthly & Annual Closing Assistance:** Deterministic Period Close Readiness Checklist (balanced trial balance, open bank diffs, unresolved critical exceptions, uncategorised transactions) + period lock flag.
- **Import & Export:** CSV import (transactions/bank/GSTR-2B) with validation preview; CSV and printable PDF financial report exports.

### Module B — Auditing, Assurance & Taxation
**Purpose:** Continuously verify financial accuracy, surface anomalies and compliance gaps, reconcile external records, and prepare audit-ready documentation within clear non-statutory boundaries.

- **Internal Audit & Verification Checks:** Automated rule runner scanning transactions, invoices, bills, and journals for control gaps.
- **Duplicate Transaction / Payment Detection:** Exact and near-match deterministic checks (same `businessId` + `counterpartyNormalized` + `amountPaise` within configurable window e.g. 7 days, or same reference/invoice number).
- **Unusual & Anomaly Detection:** Statistical z-score / IQR or multiple-of-category-median outlier flagging, round-number high-value payments, weekend/after-hours entries (when timestamped), and sudden vendor spend spikes.
- **Missing Transaction / Gap Identification:** Invoice/bill sequence gap detection, bank statement rows without ledger entries, and bills missing GSTIN or invoice metadata.
- **Bank Reconciliation:** Match imported `BankTransaction` records against ledger `1010 Bank` journal lines by exact amount + date proximity (±3 days) + reference/party similarity; classify as `MATCHED`, `UNMATCHED_BANK_DEBIT`, `UNMATCHED_BANK_CREDIT`, or `UNMATCHED_BOOK_ENTRY`.
- **GST Data Validation & Sample GSTR-2B vs Purchase Register Reconciliation:** Validate 15-character GSTIN format and tax math (`CGST === SGST` for intra-state, `IGST` for inter-state); match purchase bills against uploaded/seeded GSTR-2B records (`MATCHED`, `AMOUNT_MISMATCH`, `MISSING_IN_GSTR2B`, `MISSING_IN_BOOKS`, `GSTIN_MISMATCH`) and calculate **Eligible ITC vs At-Risk ITC**.
- **Tax Preparation Assistance & Compliance Calendar:** Monthly/quarterly Indian MSME compliance tracker (GSTR-1 on 11th, GSTR-3B on 20th, TDS deposit on 7th, Advance Tax instalments) with status tracking (`UPCOMING`, `DUE_SOON`, `OVERDUE`, `COMPLETED_BY_USER`).
- **Audit Evidence, Audit Trail & Exception Management:** Immutable `AuditLog` capturing actor, role, timestamp, entity, before/after state; `AuditException` queue (`OPEN`, `UNDER_REVIEW`, `RESOLVED`, `DISMISSED`) with evidence notes/file references; Audit-Ready Summary export.

> **Mandatory Regulatory Boundary:** CAFlow is strictly an internal assistance and preparation platform. Every Module B view and export explicitly states that software checks do **not** constitute a statutory audit, CA certification, tax return filing, or legal representation.

### Module C — Financial & Business Advisory
**Purpose:** Turn verified accounting and assurance data into forward-looking operational and strategic decisions.

- **Financial Health Assessment:** Consumes the Health & Risk Engine's 5-pillar score and trend analysis.
- **Cash Flow & Working Capital Analysis:** Operating cash conversion, Cash Runway (months at current net burn or operating outflow), **DSO (Days Sales Outstanding)**, **DPO (Days Payable Outstanding)**, Working Capital Gap, and Cash-vs-Profit divergence indicator.
- **Budget Planning & Budget-vs-Actual Analysis:** Monthly/quarterly budgets by expense account (`5000`–`5999`), real-time actual spend aggregation, percentage utilization, and variance alerts (`ON_TRACK`, `WARNING >= 85%`, `OVERSPENT > 100%`).
- **Profitability, Revenue & Cost Optimisation:** Gross margin %, Net margin %, Revenue growth MoM, Top Expense Drivers, Customer concentration risk, and cost-reduction targets anchored to actual overspent categories.
- **Receivables & Payables Analysis:** Ageing buckets (`Current`, `1–30`, `31–60`, `61–90`, `90+` days), top overdue customers, and upcoming supplier payment obligations.
- **Deterministic Forecasting & Scenario Analysis:** Interactive 3-month / 6-month cash projection engine using trailing averages + interactive sliders (e.g., *"Collect 60% of overdue AR"*, *"Reduce Freight overspend by 25%"*, *"Sales +15% with 45-day credit"*), computing exact projected cash balance with zero LLM involvement.
- **Business Performance Recommendations:** Deterministic rule-matched action cards linked directly to quantified rupee impacts.

---

## 6. Complete Feature Catalogue & Iterative Self-Review Decisions

### Six Mandatory Internal Review Cycles (Documented Findings & Decisions)

#### Cycle 1 — Initial Product Analysis
- **Findings:** Treating Accounting, Auditing, and Advisory as isolated tabs risks producing three small disjoint apps. The connecting tissue must be a shared double-entry ledger + unified event/exception pipeline feeding the Financial Health & Risk Engine.
- **Decisions:** Standardize one canonical `JournalEntry` store for all accounting truth; derive P&L, Balance Sheet, Cash Flow, Budgets, and Ageing strictly from posted entries and invoice/bill documents; route all Module B findings into `AuditException` items read by the Health Engine.

#### Cycle 2 — Missing Feature Detection (MSME Owner Perspective)
- **Findings:** Initial feature list lacked: (1) **Opening Balances & Indian FY (Apr 1 – Mar 31)**, without which Balance Sheets and Cash Flow starting cash fail to tie; (2) **Receivables/Payables Ageing Buckets**, without which "rising sales + delayed collections" cannot be diagnosed visually; (3) **Counterparty / GSTIN normalization**, needed to catch duplicate payments and GSTR-2B mismatches; (4) **One-Click Demo Reset & Role Switcher** for reliable live demos; (5) **Exception Resolution Workflow** (`OPEN` -> `RESOLVED` with notes) so issues aren't dead-end alerts.
- **Decisions:** Added Opening Balance journal support (`2026-04-01`), Ageing Buckets (`0-30`, `31-60`, `61-90`, `90+`), normalized party metadata, Exception resolution states, and a Demo Reset + Role Switcher control.

#### Cycle 3 — Professional Domain Review (Accounting, GST & Regulatory)
- **Findings:**
  1. Floating-point INR (`0.1 + 0.2`) causes 1-paisa Balance Sheet imbalances.
  2. Deleting or editing posted transactions breaks audit trails.
  3. Cash Flow Statement must reconcile `Opening Cash + Net CF === Closing Cash` on the Balance Sheet.
  4. Under CGST Act Section 16(2)(aa), ITC cannot be claimed beyond GSTR-2B reflection—mismatch amounts must be quantified as "At-Risk ITC", not ignored.
  5. Any phrasing like "Audit Passed" or "Tax Filed" creates legal/regulatory misrepresentation.
- **Decisions:** Mandated integer paise everywhere in DB/services; enforced append-only `REVERSAL` journals; specified exact indirect Cash Flow formula; classified GSTR-2B mismatches with exact paise diff; added mandatory non-statutory disclaimers across UI, PDFs, and AI Advisor prompts.

#### Cycle 4 — Competitor & Differentiation Review (TallyPrime, Zoho Books, ClearTax)
- **Findings:**
  - *TallyPrime* excels at fast keyboard voucher entry and statutory depth, but lacks plain-English owner diagnostics and modern cross-module risk explanations.
  - *Zoho Books* excels at invoicing/SaaS UX, but keeps bank recon, GST exceptions, and advisory ratios in separate reports without causal explanations.
  - *ClearTax* excels at GST return matching, but isn't a full managerial accounting + cash-flow advisory cockpit.
- **Decisions:** Differentiate CAFlow via the **"Signal-to-Action" Explainability Engine**: every anomaly (e.g., `₹12,000` duplicate payout, `₹5,000` missing bank debit, `₹1,800` ITC mismatch, `₹16,500` freight overspend, `₹2,12,400` overdue AR) shows its **exact rupee impact on cash/profit/compliance**, **5-part structured narrative**, and **1-click drill-down to the underlying ledger/evidence**.

#### Cycle 5 — Hackathon Feasibility Review (5 Devs × 4 Hours)
- **Findings:** Full auth signup/OTP, `.xlsx` binary parsing edge cases, server-side Puppeteer PDF rendering, S3 document storage, and automated email alerts will blow the 4-hour budget and risk demo failure. Local MongoDB service is already running on `127.0.0.1:27017` and Node `v26.13.1` is installed—ideal for a single TypeScript monorepo (`client/` + `server/`) with zero container orchestration overhead.
- **Decisions:**
  - Use **CSV** import/export as P0 (downloadable templates + parser); move `.xlsx` parsing to P1.
  - Use **styled printable React report view (`window.print()`) + `jspdf` fallback** for PDF export (P0) instead of Puppeteer.
  - Use **lightweight JWT + Demo Role Switcher** (Owner / Accountant / Reviewer) instead of multi-step registration/email verification.
  - Store **evidence notes/metadata** in MongoDB for P0; move binary file uploads to P1.
  - Keep **one single backend Express service + one React Vite SPA**.

#### Cycle 6 — Final Architecture & Quality Review
- **Findings:** Verified mathematical consistency across all 6 Sharma Manufacturing test cases: using `18%` GST on round taxable values ensures zero fractional-paisa rounding discrepancies between Purchase Register, GSTR-2B, Ledger, Bank CSV, and Trial Balance. Verified that `C:\DCGC` sandbox permissions may require host/unsandboxed execution for file writes if using restricted shells, and confirmed MongoDB service is active locally while `gh` CLI is absent.
- **Decisions:** Locked exact shared TypeScript contracts, non-overlapping file ownership per developer across 5 tracks, deterministic seed script with pre-verified Trial Balance (`Total Debits === Total Credits`), and strict Gemini isolation behind `aiAdvisorService.ts`.

---

## 7. Financial Health & Risk Engine (Core Differentiator)

### Architecture & Scoring Model (`0–100` Scale)
The Financial Health & Risk Engine runs deterministically on backend-verified data (`healthEngineService.ts`). It computes a **Composite Health Score (`0–100`)** and **Risk Level** (`LOW: 80–100`, `MODERATE: 60–79`, `ELEVATED: 40–59`, `CRITICAL: 0–39`) across **5 Weighted Pillars**:

| Pillar | Weight | Inputs Analysed | Deterministic Scoring Rule (Summary) |
|---|---|---|---|
| **1. Liquidity & Cash Flow** | **25 pts** | Cash & Bank balance, Operating Cash Flow, Cash Runway (months), Cash-vs-Profit gap | Full 25 pts if Operating CF > 0 and Runway ≥ 3 months. Deduct `-6` if Operating CF < 0 while Net Profit > 0; `-5` per month runway < 3; `-4` if bank balance < upcoming 30-day payables. |
| **2. Receivables & Collections** | **20 pts** | Total AR, Overdue AR %, DSO, Revenue growth vs Collection ratio | Full 20 pts if Overdue AR < 10% and DSO ≤ 35 days. Deduct `-1` per 4% overdue AR above 10% (max `-12`); `-4` if MoM revenue rises ≥ 15% while collection rate drops < 70%. |
| **3. Profitability & Budget Control** | **20 pts** | Net Profit Margin %, Gross Margin trend, Budget-vs-Actual category overspends | Full 20 pts if Net Margin ≥ 12% and zero budget overspends. Deduct `-5` per category > 15% over budget (max `-10`); `-5` if Net Margin < 5% or negative. |
| **4. Internal Audit & Reconciliation** | **20 pts** | Duplicate payments (`OPEN`), Unmatched bank entries, Sequence/posting anomalies | Full 20 pts if 0 open critical/high exceptions. Deduct `-6` per unresolved duplicate payment; `-5` per unmatched bank debit > ₹1,000; `-2` per medium anomaly (capped at 20). |
| **5. GST & Compliance Readiness** | **15 pts** | GSTR-2B vs Purchase Register mismatches, At-risk ITC, Overdue compliance tasks | Full 15 pts if 0 GST mismatches and 0 overdue filings. Deduct `-5` per GSTR-2B amount/missing mismatch; `-4` per overdue compliance deadline (capped at 15). |

**Total Health Score** = `Sum(5 Pillar Scores)` (clamped `0` to `100`). Every deduction emits a structured `ScoreDeduction` object (`pillar`, `pointsDeducted`, `ruleCode`, `metricValue`, `threshold`, `linkedEntityIds`) so users see *exactly why* the score is, say, `61 / 100`.

### Mandatory 5-Part Explainability Schema
Every flagged finding/risk generated by the engine follows this strict JSON contract:

```typescript
export interface ExplainableFinding {
  id: string;
  code: string;                 // e.g., "DUP_SUPPLIER_PAYMENT", "CASH_COLLECTION_LAG"
  moduleSource: "ACCOUNTING" | "AUDIT" | "ADVISORY" | "CROSS_MODULE";
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  financialImpactPaise: number; // Quantified INR exposure (0 if qualitative)
  title: string;
  whatHappened: string;         // 1. Observed deterministic facts with exact ₹ figures & dates
  whatIsWrong: string;          // 2. The specific rule/threshold breach or discrepancy
  whyItMatters: string;         // 3. Business, cash flow, or compliance consequence
  whatCouldHappenNext: string;  // 4. Forward risk if unaddressed (30-60 day horizon)
  whatToDo: string[];           // 5. Concrete ordered action steps for Owner/Accountant
  linkedRecords: Array<{ type: string; id: string; label: string }>;
  status: "OPEN" | "UNDER_REVIEW" | "RESOLVED" | "DISMISSED";
}
```

> **Strict Grounding Rule:** Every number inside `whatHappened` through `whatToDo` is interpolated directly from verified database queries—never estimated or hallucinated.

---

## 8. Gemini AI Advisor Architecture

### Compliance with Strict Gemini API Policy
1. **Single Feature Scope:** Gemini is used **exclusively** in the **AI Financial Advisor** drawer/page.
2. **Explicit User Trigger Only:** Only called on `POST /api/v1/advisor/ask` when the user submits a question (no polling, no auto-summarize on page load, no background jobs).
3. **Single Backend Integration Point:** `server/src/services/aiAdvisorService.ts`. Frontend never imports Gemini SDKs or holds `GEMINI_API_KEY`.
4. **Input Grounding:** Before calling Gemini, `aiAdvisorService.ts` constructs a compact, verified `AdvisorContextDTO` from `healthEngineService` and `reportingService` (all amounts pre-formatted in INR alongside paise totals, score breakdown, top findings, ageing summary, budget variances, GST summary).
5. **Mandatory Prompt Contract:** System instructions force Gemini to:
   - Never calculate, extrapolate, or invent financial figures.
   - Structure responses into **three explicit sections**: `Verified Facts`, `Possible Interpretations`, `Recommended Next Steps`.
   - Include a non-statutory disclaimer for any tax/audit topic.
6. **Abuse, Quota & Failure Protection:**
   - Rate limiter: max `10 requests / 15 minutes` per user/business (`express-rate-limit`), max prompt length `500` chars.
   - Request timeout: `12,000 ms`, **zero automatic retries** on error or `429 RESOURCE_EXHAUSTED`.
   - **Graceful Fallback:** If `GEMINI_API_KEY` is missing, rate limit is hit, or Gemini returns an error, the backend returns HTTP `200` with `mode: "DETERMINISTIC_FALLBACK"` and a structured plain-language brief generated deterministically from the top `ExplainableFinding` items—keeping the user unblocked and the rest of CAFlow 100% functional.

---

## 9. User Roles and Permissions

| Capability | Owner | Accountant | Reviewer (CA / Internal Auditor) |
|---|---|---|---|
| View Dashboard, Health Score & Statements | Yes | Yes | Yes |
| Create / Post Manual Transactions, Invoices, Bills | Yes | Yes | No (Read-only books) |
| Create Reversal Journal Entries | Yes | Yes | No |
| Import CSV (Bank, GSTR-2B, Transactions) | Yes | Yes | No |
| Run Audit Checks, Bank Recon & GST Recon | Yes | Yes | Yes |
| Resolve / Dismiss Audit Exceptions | Yes (with reason) | Yes (submit/review) | Yes (approve/flag) |
| Add Audit Evidence Notes & Review Sign-off | Yes | Yes | Yes |
| Edit Budgets & Run Scenarios | Yes | Yes | Read-only Scenarios |
| Use AI Financial Advisor | Yes | Yes | Yes |
| Reset Demo Data / Manage Business Profile | Yes | No | No |

*Implementation for 4-hour MVP:* Standard Bearer JWT auth with a seeded **One-Click Role Switcher** in the header (`Owner: Rajesh Sharma`, `Accountant: Priya Verma`, `Reviewer: CA Ananya Rao`) backed by real `requireAuth` + `requireRole(...)` + `businessId` scoping middleware on the backend.

---

## 10. User Journeys

### Journey 1 — Business Owner Morning Health Check (Demo Golden Path)
1. Logs in as **Owner (Rajesh Sharma — Sharma Manufacturing)**.
2. Lands on **Executive Dashboard**: sees Health Score (`61/100 — Moderate Risk`), Revenue growth (`₹2.50L → ₹4.60L`), Cash vs Profit divergence alert, and Top 4 Risk Cards.
3. Clicks **"Duplicate Payment of ₹12,000"** -> navigates straight to Module B Exceptions with the 5-part explanation and linked payments (`PAY-201`, `PAY-202` to Bharat Steel Traders).
4. Switches to **Module C — Advisory & Scenarios**: sees `Freight & Logistics` 66% over budget (`₹41,500` vs `₹25,000`) and simulates *"Collect 60% of overdue AR (`Kiran Distributors` + `Metro Retail Hub`)"* -> sees projected 60-day cash balance recover immediately.
5. Opens **AI Financial Advisor** -> asks *"Why is our cash low even though sales grew 84%?"* -> receives grounded response separating Verified Facts, Interpretations, and Next Steps.

### Journey 2 — Accountant Monthly Close & Reconciliation
1. Switches role to **Accountant (Priya Verma)**.
2. Opens **Module A — Transactions & Ledger**: enters a manual expense or imports Bank CSV (`bank-nov-2026.csv`).
3. Opens **Module B — Bank Reconciliation**: runs auto-match -> spots unmatched `₹5,000` bank debit (`NEFT-DR-UNKNOWN-MAINT-9921`), either creates the missing `Repairs & Maintenance` journal entry to reconcile or flags an exception.
4. Opens **Module B — GST Reconciliation**: uploads/reviews GSTR-2B vs Purchase Register -> inspects `BILL-107 (Apex Packaging)` `₹1,800` ITC mismatch and marks it `UNDER_REVIEW` pending vendor credit note / GSTR-1 amendment.

### Journey 3 — Reviewer (CA) Pre-Audit Inspection
1. Switches role to **Reviewer (CA Ananya Rao)**.
2. Reviews **Trial Balance** (confirms `Total Debits === Total Credits`) and **Period Closing Readiness Checklist**.
3. Inspects **Audit Trail** and **Exception Queue**, adds reviewer note *"Confirmed duplicate payout with vendor; recovery credit note awaited"*, and exports **Audit-Ready Summary CSV/PDF** (carrying explicit non-statutory assistance footer).

---

## 11. Application Navigation

Persistent left sidebar (collapsible on mobile) organized explicitly around the **Overview + 3 Foundational Modules + Utilities**, with zero emoji icons (Lucide icons only):

- **Overview**
  - `Dashboard` (`/`) — KPIs, Health Score widget, Cash vs Profit chart, Top Priority Risks
- **Module A — Accounting**
  - `Transactions & Invoices` (`/accounting/transactions`) — Sales invoices, purchase bills, expenses, payments, CSV import
  - `Chart of Accounts & Ledger` (`/accounting/ledger`) — CoA, Journal Entries, Trial Balance, New Manual Journal
  - `Financial Statements` (`/accounting/reports`) — P&L, Balance Sheet, Cash Flow, Period Close Checklist, PDF/CSV Export
- **Module B — Audit & Tax**
  - `Audit & Exceptions` (`/audit/exceptions`) — Duplicate payments, anomalies, missing gaps, exception resolution
  - `Bank Reconciliation` (`/audit/bank-reconciliation`) — Bank CSV vs Ledger matching & diff resolution
  - `GST & Compliance` (`/audit/gst`) — GSTR-2B vs Purchase Register recon, ITC summary, Compliance Calendar
  - `Audit Trail` (`/audit/trail`) — Immutable activity log & evidence notes
- **Module C — Advisory**
  - `Health & Risk Engine` (`/advisory/health`) — 5-pillar score breakdown, deterministic 5-part risk explanations
  - `Budgets & Working Capital` (`/advisory/budgets`) — Budget vs Actual, AR/AP Ageing (`0-30/31-60/61-90/90+`), DSO/DPO
  - `Forecast & Scenarios` (`/advisory/scenarios`) — Interactive 3–6 month deterministic cash & profit simulator
- **Intelligence & Settings**
  - `AI Financial Advisor` (`/advisor`) — Optional Gemini Q&A drawer/view with status badge & fallback notice
  - `Business Profile` (`/settings`) — Business GSTIN/FY details, Role Switcher, Demo Data Reset

---

## 12. UI/UX Design System

- **Aesthetic Direction:** High-trust enterprise financial workspace (inspired by Stripe / Linear / Mercury / Zoho Books clarity—crisp white cards, subtle 1px `#E2E8F0` borders, tabular monospace numbers, high contrast, zero flashy gradients or decorative widgets).
- **Color Palette:**
  - Canvas Background: `#F8FAFC` (Slate 50) · Surface Cards: `#FFFFFF` · Sidebar: `#0F172A` (Slate 900)
  - Primary Brand Accent: `#1E40AF` (Deep Trust Blue) · Interactive Hover: `#1D4ED8`
  - Semantic Status: Healthy `#15803D` (`#DCFCE7` bg) · Warning `#B45309` (`#FEF3C7` bg) · Critical `#B91C1C` (`#FEE2E2` bg) · Info `#0369A1`
  - Text: Primary `#0F172A`, Muted `#475569`, Subtle `#64748B`
- **Typography:**
  - UI Font: `Inter`, system-ui, sans-serif
  - Financial Figures: `font-variant-numeric: tabular-nums` (`JetBrains Mono` or `Inter` with `tabular-nums`) formatted in Indian numbering (`₹1,18,000.00` via `Intl.NumberFormat('en-IN')`).
- **Component & State Standards:**
  - Every data panel defines explicit **Loading Skeleton**, **Empty State** (with CTA e.g. "Upload Bank CSV" or "Load Demo Data"), and **Error Banner** (non-blocking retry).
  - Persistent **Demo Data Badge** when viewing seeded demo data (`Demo Mode: Sharma Manufacturing — FY 2026-27`).
  - Persistent subtle **Regulatory Disclaimer Footer** in Module B and Financial Reports.

---

## 13. Frontend Architecture

**Stack:** React 18+ · Vite · TypeScript · Tailwind CSS · `lucide-react` · `recharts` · `react-router-dom` · `papaparse` (client preview) · `jspdf` + `jspdf-autotable` (or `@media print` report view).

```text
client/src/
├── api/                  # Typed fetch client + module API wrappers (auth, accounting, audit, advisory, advisor)
├── components/
│   ├── ui/               # Reusable primitives (Card, Badge, Button, Table, Modal, Drawer, Alert, Skeleton)
│   ├── layout/           # AppShell, Sidebar, TopBar (RoleSwitcher, BusinessSelector, DemoResetBtn)
│   ├── charts/           # CashVsProfitChart, AgeingBarChart, BudgetVarianceChart, HealthGauge
│   └── shared/           # MoneyDisplay (paise->INR), DisclaimerBanner, FivePartFindingCard
├── context/              # AuthContext (user, role, businessId), ToastContext
├── features/
│   ├── dashboard/        # Executive Dashboard
│   ├── accounting/       # Transactions, Invoices/Bills, CoA/Ledger, Statements, CSV Import Modal
│   ├── audit/            # Exceptions Queue, Bank Recon, GST 2B Recon, Compliance Calendar, Audit Trail
│   ├── advisory/         # Health Breakdown, Budgets & Ageing, Scenario Simulator
│   ├── advisor/          # AI Financial Advisor chat/panel (strictly optional)
│   └── settings/         # Business profile & demo management
├── utils/                # formatINR(paise), date formatting, CSV download helpers
├── App.tsx
└── main.tsx
```

**Frontend Rules:**
- Zero accounting math or health scoring in React components; frontend only formats `paise` -> `₹` and plots backend-computed series (exception: Scenario Simulator sends parameters to `POST /api/v1/advisory/scenarios` or previews pure linear deltas clearly labeled "Simulation").
- Strict TypeScript interfaces mirroring backend DTOs.

---

## 14. Backend Architecture

**Stack:** Node.js (`v26.13.1`) · Express.js · TypeScript (`tsx` in dev, `tsc` build) · Mongoose (MongoDB) · `zod` (schema validation) · `jsonwebtoken` · `multer` (CSV upload in memory) · `csv-parse` · `express-rate-limit` · `@google/genai` (only in `aiAdvisorService.ts`).

```text
server/src/
├── config/               # env.ts (Zod-validated env vars), db.ts (MongoDB connection)
├── middleware/           # authMiddleware.ts, roleMiddleware.ts, businessScopeMiddleware.ts, errorHandler.ts, rateLimiter.ts
├── models/               # Mongoose schemas (all include businessId + timestamps)
├── services/
│   ├── accounting/
│   │   ├── ledgerService.ts          # Post/Reverse double-entry journals, Trial Balance
│   │   ├── transactionService.ts     # Invoices, Bills, Payments, Expenses, Auto-categorisation
│   │   └── reportingService.ts       # P&L, Balance Sheet, Cash Flow, Ageing, Period Close check
│   ├── audit/
│   │   ├── auditRulesService.ts      # Duplicate payment, anomaly, invoice gap checks
│   │   ├── bankReconService.ts       # Bank CSV parser & deterministic matcher
│   │   ├── gstReconService.ts        # GSTR-2B parser, GSTIN validator, Purchase vs 2B matcher
│   │   └── auditLogService.ts        # Immutable audit trail writer
│   ├── advisory/
│   │   ├── budgetService.ts          # Budget CRUD + Budget vs Actual variance
│   │   ├── scenarioService.ts        # Deterministic cash/profit forecast & what-if scenarios
│   │   └── healthEngineService.ts    # 5-pillar Health Score + 5-Part Explainable Findings
│   ├── ai/
│   │   └── aiAdvisorService.ts       # ONLY Gemini integration point + deterministic fallback
│   └── seed/
│       └── sharmaSeedService.ts      # Idempotent reset & seed for Sharma Manufacturing
├── routes/               # Thin Express routers delegating to services
├── utils/                # money.ts (paise helpers), gst.ts, csv.ts
└── app.ts / server.ts
```

---

## 15. Database Schema (MongoDB Collections)

Every business-owned collection carries `businessId: ObjectId` (indexed) and stores all monetary values as **integer paise** (`Number` with custom Mongoose integer validator).

1. **`businesses`**: `{ _id, name, legalName, gstin, industryType, fiscalYearStartMonth (4), currency ("INR"), openingDate, isDemo, createdAt }`
2. **`users`**: `{ _id, businessId, name, email, role ("OWNER" | "ACCOUNTANT" | "REVIEWER"), passwordHash, isDemoUser }`
3. **`accounts`** *(Chart of Accounts)*: `{ _id, businessId, code, name, type ("ASSET" | "LIABILITY" | "EQUITY" | "INCOME" | "EXPENSE"), subType, normalBalance ("DEBIT" | "CREDIT"), isSystem, isActive }` — Compound unique index `{ businessId, code }`.
4. **`journalEntries`**: `{ _id, businessId, entryNumber, entryDate, description, sourceType ("INVOICE" | "BILL" | "PAYMENT" | "RECEIPT" | "EXPENSE" | "MANUAL" | "OPENING_BALANCE" | "REVERSAL"), sourceId, status ("POSTED" | "REVERSED"), reversesEntryId, lines: [{ accountId, accountCode, debitPaise, creditPaise, memo }], totalDebitPaise, totalCreditPaise, createdBy, createdAt }` — Index `{ businessId, entryDate }`.
5. **`invoices`** *(Receivables & Payables unified or separate; keep `invoices` for AR and `bills` for AP or `commercialDocs` with `docType: "CUSTOMER_INVOICE" | "SUPPLIER_BILL"` — separate `invoices` & `bills` collections are clearest for 5 devs)*:
   - **`invoices`**: `{ _id, businessId, invoiceNumber, customerName, customerGstin, issueDate, dueDate, taxablePaise, cgstPaise, sgstPaise, igstPaise, totalPaise, paidPaise, status ("DRAFT" | "UNPAID" | "PARTIAL" | "PAID" | "OVERDUE"), journalEntryId, lines: [...] }`
   - **`bills`** *(Purchase Register)*: `{ _id, businessId, billNumber, supplierInvoiceNo, supplierName, supplierNormalized, supplierGstin, issueDate, dueDate, expenseAccountCode, taxablePaise, cgstPaise, sgstPaise, igstPaise, totalPaise, paidPaise, status, journalEntryId, gstStatus ("UNCHECKED" | "MATCHED" | "AMOUNT_MISMATCH" | "MISSING_IN_GSTR2B") }`
6. **`payments`** *(Receipts & Supplier Payouts + Direct Expenses)*: `{ _id, businessId, direction ("INFLOW" | "OUTFLOW"), partyName, partyNormalized, paymentDate, amountPaise, mode ("NEFT" | "UPI" | "RTGS" | "CHEQUE" | "CASH"), referenceNo, linkedDocType ("INVOICE" | "BILL" | "EXPENSE"), linkedDocId, expenseAccountCode, bankAccountCode ("1010" | "1000"), journalEntryId }`
7. **`bankTransactions`**: `{ _id, businessId, importBatchId, txnDate, description, referenceNo, debitPaise, creditPaise, balancePaise, reconStatus ("UNMATCHED" | "MATCHED" | "IGNORED"), matchedJournalEntryId, matchedPaymentId }`
8. **`gstr2bRecords`**: `{ _id, businessId, importBatchId, returnPeriod ("2026-11"), supplierGstin, supplierName, invoiceNumber, invoiceDate, taxablePaise, cgstPaise, sgstPaise, igstPaise, totalPaise, reconStatus ("MATCHED" | "AMOUNT_MISMATCH" | "MISSING_IN_BOOKS" | "GSTIN_MISMATCH"), matchedBillId, discrepancyPaise }`
9. **`budgets`**: `{ _id, businessId, period ("2026-11"), accountCode, accountName, limitPaise }` — Unique `{ businessId, period, accountCode }`.
10. **`auditExceptions`**: `{ _id, businessId, ruleCode, category ("DUPLICATE_PAYMENT" | "BANK_RECON" | "GST_MISMATCH" | "ANOMALY" | "GAP" | "OVERDUE_AR" | "BUDGET_OVERRUN"), severity, title, impactPaise, explanation: ExplainableFindingFields, status ("OPEN" | "UNDER_REVIEW" | "RESOLVED" | "DISMISSED"), resolutionNote, resolvedBy, resolvedAt, evidenceRefs: [{ label, note, attachedAt }] }`
11. **`complianceItems`**: `{ _id, businessId, title, category ("GST" | "TDS" | "INCOME_TAX" | "CLOSING"), periodLabel, dueDate, status ("UPCOMING" | "DUE_SOON" | "OVERDUE" | "COMPLETED_BY_USER"), notes }`
12. **`auditLogs`**: `{ _id, businessId, actorId, actorName, actorRole, action, entityType, entityId, summary, metadata, createdAt }` *(Append-only)*.

---

## 16. API Endpoint Plan (`/api/v1`)

All endpoints except `/health` and `/auth/demo-login` require `Authorization: Bearer <token>` and resolve `req.businessId` from the verified token/active business context.

- **System & Auth**
  - `GET /api/v1/health` — DB status & Gemini availability flag (`geminiEnabled: boolean`, never leaks key)
  - `POST /api/v1/auth/demo-login` — Issues JWT for selected demo role (`OWNER` | `ACCOUNTANT` | `REVIEWER`)
  - `GET /api/v1/business` / `PATCH /api/v1/business` — Business profile
  - `POST /api/v1/demo/reset` — (`OWNER` only) Resets and re-seeds Sharma Manufacturing
- **Module A — Accounting & Reporting**
  - `GET /api/v1/accounting/accounts` / `POST /api/v1/accounting/accounts`
  - `GET /api/v1/accounting/journals` / `POST /api/v1/accounting/journals` / `POST /api/v1/accounting/journals/:id/reverse`
  - `GET /api/v1/accounting/invoices` / `POST /api/v1/accounting/invoices` / `POST /api/v1/accounting/invoices/:id/record-payment`
  - `GET /api/v1/accounting/bills` / `POST /api/v1/accounting/bills` / `POST /api/v1/accounting/bills/:id/record-payment`
  - `GET /api/v1/accounting/payments` / `POST /api/v1/accounting/payments` (includes direct expenses)
  - `POST /api/v1/accounting/import-csv` — Bulk import transactions with validation summary
  - `GET /api/v1/accounting/trial-balance?asOf=YYYY-MM-DD`
  - `GET /api/v1/accounting/reports/pnl?from=...&to=...`
  - `GET /api/v1/accounting/reports/balance-sheet?asOf=...`
  - `GET /api/v1/accounting/reports/cash-flow?from=...&to=...`
  - `GET /api/v1/accounting/reports/export?type=pnl|bs|cf|ledger&format=csv`
  - `GET /api/v1/accounting/closing-readiness?period=YYYY-MM`
- **Module B — Auditing, Assurance & Taxation**
  - `POST /api/v1/audit/run-checks` — Executes deterministic rules (duplicates, anomalies, gaps) & refreshes `auditExceptions`
  - `GET /api/v1/audit/exceptions` / `PATCH /api/v1/audit/exceptions/:id` (update status + resolution/evidence note)
  - `POST /api/v1/audit/bank-reconciliation/import` & `POST /api/v1/audit/bank-reconciliation/run` & `GET /api/v1/audit/bank-reconciliation`
  - `POST /api/v1/audit/gst-reconciliation/import-2b` & `POST /api/v1/audit/gst-reconciliation/run` & `GET /api/v1/audit/gst-reconciliation`
  - `GET /api/v1/audit/compliance-calendar` / `PATCH /api/v1/audit/compliance-calendar/:id`
  - `GET /api/v1/audit/trail`
  - `GET /api/v1/audit/export-summary?format=csv`
- **Module C & Health Engine**
  - `GET /api/v1/advisory/health` — Returns 5-pillar score, deductions, and all 5-part `ExplainableFinding` cards
  - `GET /api/v1/advisory/working-capital` — DSO, DPO, Cash Runway, AR/AP Ageing buckets (`0-30`, `31-60`, `61-90`, `90+`)
  - `GET /api/v1/advisory/budgets?period=YYYY-MM` / `PUT /api/v1/advisory/budgets`
  - `POST /api/v1/advisory/scenarios` — Deterministic 3-to-6-month projection from input levers
- **Optional AI Financial Advisor**
  - `POST /api/v1/advisor/ask` — Rate-limited `{ question: string }`; returns Gemini explanation or `DETERMINISTIC_FALLBACK`

---

## 17. Accounting Calculation Rules (Deterministic Formulas)

1. **Integer Paise Standard:**
   - All inputs `rupees` parsed via `Math.round(Number(value) * 100)` after regex validation (`/^\d+(\.\d{1,2})?$/`).
   - All stored fields are integers (`totalPaise`).
2. **Journal Entry Balancing Invariant:**
   - `lines.length >= 2`
   - Every line satisfies `(debitPaise > 0 && creditPaise === 0) || (creditPaise > 0 && debitPaise === 0)`
   - `sum(debitPaise) === sum(creditPaise) && sum(debitPaise) > 0`
3. **Standard Posting Templates:**
   - **Customer Invoice (₹1,00,000 + 9% CGST + 9% SGST):**
     - DR `1100 Accounts Receivable` `11800000` | CR `4000 Sales Revenue` `10000000`, CR `2100 Output CGST` `900000`, CR `2110 Output SGST` `900000`.
   - **Customer Receipt (₹1,18,000):**
     - DR `1010 HDFC Bank` `11800000` | CR `1100 Accounts Receivable` `11800000`.
   - **Supplier Bill (₹40,000 + 9% CGST + 9% SGST):**
     - DR `5000 Raw Material Purchases` `4000000`, DR `1200 Input CGST` `360000`, DR `1210 Input SGST` `360000` | CR `2000 Accounts Payable` `4720000`.
   - **Supplier Payment (₹12,000):**
     - DR `2000 Accounts Payable` `1200000` | CR `1010 HDFC Bank` `1200000`.
4. **Account Net Balance Sign Convention:**
   - `DEBIT`-normal (`ASSET`, `EXPENSE`): `balance = sum(debits) - sum(credits)`
   - `CREDIT`-normal (`LIABILITY`, `EQUITY`, `INCOME`): `balance = sum(credits) - sum(debits)`
5. **P&L (`from` .. `to`):**
   - `Total Income = Sum(INCOME account net credits in period)`
   - `COGS = Sum(5000 Raw Material Purchases in period)`
   - `Gross Profit = Total Income - COGS`
   - `Operating Expenses = Sum(5100..5999 EXPENSE accounts in period)`
   - `Net Profit = Gross Profit - Operating Expenses`
6. **Balance Sheet (`asOf`):**
   - `Assets = Sum(ASSET account balances <= asOf)`
   - `Liabilities = Sum(LIABILITY account balances <= asOf)`
   - `Equity = Sum(EQUITY account balances <= asOf) + Cumulative Net Profit (FY start .. asOf)`
   - **Hard Assertion:** `Assets === Liabilities + Equity` (verified on every response; returns assertion metadata `isBalanced: true, diffPaise: 0`).
7. **Cash Flow Statement (Indirect, `from` .. `to`):**
   - `Opening Cash = Cash(1000) + Bank(1010) as of day before 'from'`
   - `Operating Cash Flow = Net Profit - (AR_end - AR_start) - (ITC_end - ITC_start) + (AP_end - AP_start) + (OutputGST_end - OutputGST_start) + (Accrued_end - Accrued_start)`
   - `Investing CF = -(FixedAssets_end - FixedAssets_start)`
   - `Financing CF = +(Capital_end - Capital_start)` *(excluding Current Period Net Profit)*
   - `Closing Cash = Opening Cash + Operating CF + Investing CF + Financing CF` -> **must equal `Cash(1000) + Bank(1010) as of 'to'`**.

---

## 18. Audit and Reconciliation Rules

1. **Duplicate Payment Rule (`DUP_SUPPLIER_PAYMENT`):**
   - Scan `payments` where `direction === 'OUTFLOW'`.
   - Group/compare pairs sharing `businessId`, `partyNormalized` (lowercased, trimmed, stripped punctuation), and identical `amountPaise > 0` where `|dateA - dateB| <= 7 days` (and not marked legitimately split with distinct invoice refs).
   - Severity: `CRITICAL` if `amountPaise >= 500000` (`₹5,000+`), else `HIGH`.
2. **Unusual / Anomaly Rule (`ANOMALY_OUTLIER`):**
   - Compute median spend per `expenseAccountCode` (when `count >= 3`). Flag any single expense/payment `> 2.5 × categoryMedian` and `>= ₹10,000`, or round-figure high-value cash payouts `>= ₹10,000` (relevant to Section 40A(3) Income Tax Act cash disallowance threshold!).
3. **Missing / Gap Rule (`INVOICE_SEQUENCE_GAP` / `UNPOSTED_GAP`):**
   - Extract numeric suffix of `INV-xxx` invoices; flag missing sequence numbers (e.g., `INV-101, INV-102, INV-104` -> missing `103`).
4. **Bank Reconciliation Rule:**
   - For each `bankTransaction` (`txnDate`, `debitPaise`, `creditPaise`):
     - Find unmatched ledger journal lines on account `1010` where `(line.creditPaise === txn.debitPaise && line.debitPaise === txn.creditPaise)` (remember: a bank debit = money out = credit to Asset `1010` in company books!) and `|journal.entryDate - txn.txnDate| <= 3 days`.
     - Prefer matching `referenceNo` substring if multiple amount candidates exist.
     - Unmatched bank debits/credits create `BANK_UNMATCHED_DEBIT` / `BANK_UNMATCHED_CREDIT` exceptions and compute `bankStatementClosing - bookBankClosing`.
5. **GSTR-2B vs Purchase Register Rule:**
   - Normalize key: `${supplierGstin.toUpperCase().trim()}::${normalizeInvNo(supplierInvoiceNo)}`.
   - Compare `bills` vs `gstr2bRecords`:
     - Key in both, `|bill.totalTaxPaise - g2b.totalTaxPaise| <= 100` (`₹1` tolerance): `MATCHED`.
     - Key in both, tax difference `> 100` paise: `AMOUNT_MISMATCH` -> compute `atRiskItcPaise = max(0, bill.totalTaxPaise - g2b.totalTaxPaise)`.
     - Key in `bills` only: `MISSING_IN_GSTR2B` -> entire bill ITC is `atRiskItcPaise`.
     - Key in `g2b` only: `MISSING_IN_BOOKS`.

---

## 19. Security and Regulatory Boundaries

### Security Controls
- **Business Isolation:** Every query includes `{ businessId: req.businessId }`. Never trust a client-supplied `businessId` without verifying user membership.
- **Input Validation:** Strict `zod` schemas on all `POST`/`PUT`/`PATCH` routes; reject floats in paise fields, enforce positive amounts, validate 15-char GSTIN regex `/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/`.
- **API Key Hygiene:** `GEMINI_API_KEY` read only in `server/src/config/env.ts`; never returned in API responses or bundled into `client/`.
- **CSV Upload Hardening:** Limit upload size (`2 MB`), accept `.csv` only, neutralize CSV formula injection (`=`, `+`, `-`, `@` prefix escaping) on CSV export.
- **Security Headers & Rate Limiting:** `helmet`, strict CORS origin (`CLIENT_ORIGIN`), and rate limiting on `/api/v1/advisor/ask` and `/api/v1/auth/*`.

### Regulatory Disclaimers (Mandatory in UI & Exports)
- **Displayed verbatim in Module B header, Reports footer, and AI Advisor:**
  > *"Disclaimer: CAFlow is a financial management, internal verification, and compliance preparation assistant. It does not perform statutory audits, issue Chartered Accountant certificates, file GST/ITR returns, or represent businesses before tax authorities. Consult a licensed Chartered Accountant for statutory certification and filings."*

---

## 20. Demo Dataset and Test Cases — **Sharma Manufacturing**

**Entity:** Sharma Manufacturing (Proprietorship, Pune, Maharashtra · GSTIN `27AABCS1429B1Z1` · FY 2026–27 · Demo Period: `2026-08-01` to `2026-11-26`).

### Opening Balances (`2026-04-01` / Carried into Aug 2026)
- `1010 HDFC Current Account`: DR `₹2,20,000` (`22000000` paise)
- `1000 Cash in Hand`: DR `₹25,000` (`2500000` paise)
- `1500 Plant & Machinery`: DR `₹5,00,000` (`50000000` paise)
- `3000 Owner's Capital`: CR `₹7,45,000` (`74500000` paise) *(Balanced: `7,45,000 === 7,45,000`)*

### Pre-Verified Seed Summary & 6 Deliberate Test Cases

| # | Mandatory Test Case | Exact Seeded Records (Sharma Manufacturing) | Deterministic Engine Outcome |
|---|---|---|---|
| **1** | **Two duplicate supplier payments of ₹12,000** | `BILL-104` (`Bharat Steel Traders`, `27AABCB1234F1Z5`, ₹29,500 = ₹25,000 + ₹4,500 GST). Two payouts: `PAY-201` on `2026-11-10` for `₹12,000` (`1200000` paise) and `PAY-202` on `2026-11-11` for `₹12,000` (`1200000` paise) via NEFT. | `DUP_SUPPLIER_PAYMENT` (`CRITICAL`, `₹12,000` excess outflow impact). |
| **2** | **One unmatched bank debit of ₹5,000** | Bank CSV row `BANK-TXN-019` on `2026-11-18`: `NEFT-DR-UNKNOWN-MAINT-9921`, debit `₹5,000` (`500000` paise). No matching `1010` journal entry exists in books. | `BANK_UNMATCHED_DEBIT` (`HIGH`, `₹5,000` recon difference: Bank Closing < Book Closing by `₹5,000`). |
| **3** | **Purchase Register vs GSTR-2B mismatch** | `BILL-107` (`Apex Packaging Pvt Ltd`, `27AABCA5678K1Z2`, `APX/26-27/089`, `2026-11-05`): Books record `₹40,000` taxable + `₹3,600` CGST + `₹3,600` SGST = `₹47,200`. Sample GSTR-2B row records `₹30,000` taxable + `₹2,700` CGST + `₹2,700` SGST = `₹35,400`. | `AMOUNT_MISMATCH` (`HIGH`, `₹1,800` at-risk ITC: `₹900` CGST + `₹900` SGST). |
| **4** | **Overdue customer invoices** | `INV-101` (`Kiran Distributors`, `2026-08-18`, due `2026-09-17`, `₹1,18,000` unpaid -> 71 days overdue as of Nov 27); `INV-103` (`Metro Retail Hub`, `2026-09-25`, due `2026-10-25`, `₹94,400` unpaid -> 33 days overdue). Plus `INV-105` (`2026-11-12`, due `2026-12-12`, `₹1,77,000` current). | `OVERDUE_AR` (`HIGH`, `₹2,12,400` overdue across `31-60` and `61-90` ageing buckets). |
| **5** | **Rising sales with delayed collections** | Monthly Revenue: Aug `₹2,50,000` → Sep `₹3,10,000` → Oct `₹3,80,000` → Nov `₹4,60,000` (`+84%` growth). Meanwhile `₹3,89,400` sits uncollected in AR (`DSO > 55 days`) while supplier & overhead outflows drain bank cash. | `CASH_COLLECTION_LAG` (`HIGH`): Positive P&L Net Profit paired with declining/tight Nov operating cash flow. |
| **6** | **Budget overspend in one expense category** | Nov 2026 Budget for `5100 Freight & Logistics`: `₹25,000` (`2500000` paise). Actual Nov 2026 Freight postings: `₹41,500` (`4150000` paise). Other categories (`Rent ₹35,000`, `Utilities ₹14,000`, `Salaries ₹95,000`) are within budget. | `BUDGET_OVERRUN` (`MEDIUM`, `+66%` / `₹16,500` overspend in `Freight & Logistics`). |

*(Plus all remaining sales invoices, raw material bills, and overhead payments are balanced 18% GST double-entry journals so the Trial Balance balances to `0` paise diff.)*

---

## 21. P0 / P1 / P2 Prioritisation (4-Hour Hackathon Scope)

| Priority | Scope & Features |
|---|---|
| **P0 (Must Ship for Live Demo)** | • Single TypeScript monorepo (`client` + `server` + MongoDB)<br>• Demo Auth + Role Switcher (`OWNER`, `ACCOUNTANT`, `REVIEWER`) + 1-click Sharma Manufacturing Seed/Reset<br>• **Module A:** CoA, Balanced Double-Entry Journal Engine, Invoices/Bills/Payments/Expenses list & creation, Bank/Tx CSV Import, P&L, Balance Sheet (balanced), Cash Flow (indirect), CSV Export + Print/PDF Report view<br>• **Module B:** Deterministic Duplicate Payment check (`₹12k`), Bank Recon (`₹5k` unmatched debit), Sample GSTR-2B vs Purchase Register Recon (`₹1,800` ITC diff), Exception resolution queue, Immutable Audit Trail, Regulatory Disclaimers<br>• **Module C & Health Engine:** 5-Pillar Health Score (0–100) + 5-Part Explainable Findings, AR/AP Ageing Buckets, Budget vs Actual (`Freight` overspend), Interactive Cash Scenario Simulator<br>• **AI Advisor:** Single backend `aiAdvisorService.ts` with Gemini + deterministic fallback |
| **P1 (If Time Permits in Hour 3–4)** | • Compliance Calendar interactive status toggles<br>• Period Close Readiness Checklist modal + period lock flag<br>• Multi-business switcher UI (backend `businessId` isolation is already P0)<br>• Evidence file attachment upload (`multer`) & `.xlsx` Excel parser<br>• Anomaly outlier & invoice sequence gap checks |
| **P2 (Post-Hackathon Roadmap)** | • Account Aggregator (RBI AA) live bank feeds<br>• GSP/GSTN API live GSTR-1 / GSTR-2B sync<br>• Automated WhatsApp/Email overdue invoice reminders<br>• Inventory & HSN/SAC stock valuation (FIFO/Weighted Avg)<br>• Multi-GSTIN branch consolidation & Tally XML migration |

---

## 22. Four-Hour Execution Plan for Five Members

**Strict File Ownership Rule:** Each member owns isolated directories/files to eliminate merge conflicts. Shared types live in `shared/types.ts` (frozen at Minute 20).

| Member | Role & Track | Owned Files / Directories | Hourly Milestones |
|---|---|---|---|
| **Dev 1** | **Backend Core, DB & Seed Architect** | `server/src/config/*`, `server/src/models/*`, `server/src/middleware/*`, `server/src/services/seed/sharmaSeedService.ts`, `shared/types.ts` | **H1:** Express+TS+Mongo boilerplate, `shared/types.ts`, all Mongoose schemas.<br>**H2:** Auth/Role/Business middleware + Sharma Manufacturing balanced seed & reset.<br>**H3:** Integration wiring & Swagger/API smoke test.<br>**H4:** Demo dry-run, edge-case hardening. |
| **Dev 2** | **Module A: Accounting & Reporting** | `server/src/services/accounting/*`, `server/src/routes/accountingRoutes.ts`, `server/src/utils/money.ts` | **H1:** `money.ts` + `ledgerService.ts` (double-entry validator + reversal).<br>**H2:** `transactionService.ts` (invoices, bills, payments, CSV import).<br>**H3:** `reportingService.ts` (P&L, BS, Cash Flow, Trial Balance, CSV export).<br>**H4:** Verify BS `Assets === L + E` and CF tie-out on Sharma seed. |
| **Dev 3** | **Module B: Audit, Bank & GST Recon** | `server/src/services/audit/*`, `server/src/routes/auditRoutes.ts`, `server/src/utils/gst.ts` | **H1:** `auditLogService.ts` + `auditRulesService.ts` (duplicate `₹12k` + gaps).<br>**H2:** `bankReconService.ts` (CSV + `₹5k` unmatched debit).<br>**H3:** `gstReconService.ts` (GSTR-2B vs Purchase Register `₹1.8k` mismatch) + exception status API.<br>**H4:** Compliance calendar & audit summary export. |
| **Dev 4** | **Module C, Health Engine & AI Advisor** | `server/src/services/advisory/*`, `server/src/services/ai/aiAdvisorService.ts`, `server/src/routes/advisoryRoutes.ts`, `server/src/routes/advisorRoutes.ts` | **H1:** `budgetService.ts` + AR/AP ageing + working capital metrics.<br>**H2:** `healthEngineService.ts` (5-pillar score + 5-part explainable cards).<br>**H3:** `scenarioService.ts` + `aiAdvisorService.ts` (Gemini + fallback + rate limit).<br>**H4:** Verify all 6 test cases emit exact findings. |
| **Dev 5** | **Frontend & Enterprise UI/UX** | `client/src/*` (AppShell, Design System, Dashboard, Module A/B/C pages, AI Drawer) | **H1:** Vite+TS+Tailwind setup, AppShell, Sidebar, Role Switcher, MoneyDisplay, mock API layer.<br>**H2:** Dashboard + Module A pages (Transactions, Ledger, Statements).<br>**H3:** Module B pages (Exceptions, Bank Recon, GST 2B) + Module C (Health, Budgets, Scenarios).<br>**H4:** Connect real APIs, print PDF styling, AI Advisor drawer, polish empty/error states. |

### Integration Checkpoints
- **T+0:30:** Freeze `shared/types.ts` and `paise` conventions.
- **T+1:30:** Seed script runs cleanly on local MongoDB; Dev 2/3/4 test services directly against seeded DB.
- **T+2:30:** All backend `/api/v1` endpoints mounted; Dev 5 switches from mocked DTOs to live backend.
- **T+3:30:** Full end-to-end demo script verified (`Reset Seed -> 6 Test Cases -> Role Switch -> Gemini Fallback & Live Test`).

---

## 23. Testing and Acceptance Criteria

### Automated Verification Plan (P0)
1. **Accounting Determinism Unit Tests:**
   - Reject unbalanced journal entry (`debit !== credit`) with HTTP `400`.
   - Reject negative or floating-point paise inputs (`120.5`).
   - Verify `Balance Sheet Assets === Liabilities + Equity` (`diffPaise === 0`) on seeded dataset and after adding a new invoice + payment.
   - Verify `Cash Flow Closing Cash === Balance Sheet Cash + Bank` (`diffPaise === 0`).
2. **Audit & Reconciliation Integration Tests on Sharma Manufacturing Seed:**
   - `POST /api/v1/audit/run-checks` detects `DUP_SUPPLIER_PAYMENT` for `₹12,000` (`Bharat Steel Traders`).
   - Bank Recon flags `₹5,000` unmatched bank debit (`BANK-TXN-019`).
   - GST Recon flags `BILL-107` (`Apex Packaging`) with `₹1,800` tax discrepancy.
3. **Health Engine & AI Isolation Tests:**
   - Health Engine returns deterministic `0–100` score + all 6 expected findings.
   - `POST /api/v1/advisor/ask` with empty `GEMINI_API_KEY` returns `200` with `mode: "DETERMINISTIC_FALLBACK"` and zero crashes; rest of platform operates normally.
4. **RBAC & Tenant Isolation Tests:**
   - `REVIEWER` attempting `POST /api/v1/accounting/journals` receives `403 Forbidden`.
   - Queries with `businessId = B` never return records belonging to `businessId = A`.

---

## 24. Risks, Dependencies and Fallbacks

| Risk / Dependency | Observed Context | Mitigation / Fallback |
|---|---|---|
| **MongoDB Availability** | Verified `MongoDB Server` Windows Service is running locally (`mongod`/`mongosh` simply not in `PATH`). | Connect via `mongodb://127.0.0.1:27017/caflow`; keep `.env` configurable for MongoDB Atlas URI if deploying externally. |
| **Workspace Shell Permissions** | Earlier inspection showed AppContainer sandbox restricted writes inside `C:\DCGC`. | Run local dev servers (`npm run dev`) in standard host terminal outside restricted sandbox if needed. |
| **Gemini API Quota / Network Failure** | Hackathon Wi-Fi or free-tier quota limits (`429`). | Strict 1-request-per-user-question trigger, 12s timeout, zero retries, and automatic `DETERMINISTIC_FALLBACK` response. |
| **Balance Sheet / Seed Drift** | Manual seed edits breaking double-entry equality. | Seed script routes *all* transactions through `ledgerService.postJournalEntry()` so invalid seed data fails loudly at startup. |
| **Merge Conflicts Across 5 Devs** | Simultaneous edits to `app.ts` or shared models. | Separate route files per module (`accountingRoutes`, `auditRoutes`, `advisoryRoutes`, `advisorRoutes`) and frozen `shared/types.ts`. |

---

## 25. Future Roadmap (Post-MVP)

- **Phase 2 (Month 1–2):** Live GSTN / GSP GSTR-2B pull, RBI Account Aggregator bank feeds, automated TDS deduction & Challan 281 prep, `.xlsx` / Tally XML importer.
- **Phase 3 (Month 3–6):** Multi-branch GSTIN consolidation, inventory & HSN batch tracking, CA Collaborator Portal (multi-client workspace for practicing CA firms with formal working-paper sign-offs), automated payment reminder workflows.

---

## Final Quality Gate Checklist

- [x] **All three foundational modules clearly represented?** Yes (Module A Accounting, Module B Audit & Tax, Module C Advisory—separate routes, services, and navigation).
- [x] **Does each module have a meaningful purpose?** Yes, distinct responsibilities feeding the unified Health Engine.
- [x] **Are accounting calculations deterministic?** Yes, integer paise backend calculations with explicit formulas.
- [x] **Is double-entry bookkeeping handled correctly?** Yes, `sum(debits) === sum(credits)` enforced + append-only `REVERSAL` entries.
- [x] **Is the Financial Health & Risk Engine explainable?** Yes, 5 weighted pillars + mandatory 5-part structured explanation linked to source records.
- [x] **Can the complete product function without Gemini?** Yes, 100% of Modules A/B/C and Health Engine are deterministic; AI Advisor includes deterministic fallback.
- [x] **Is Gemini restricted to the optional AI Financial Advisor?** Yes, isolated to `aiAdvisorService.ts` on explicit user query only.
- [x] **Are GST and audit limitations clearly communicated?** Yes, explicit regulatory boundaries and disclaimers across UI, exports, and AI Advisor.
- [x] **Is the MVP realistic in four hours?** Yes, monolithic TypeScript stack, local MongoDB, CSV-first ingestion, client print/PDF export, P0/P1/P2 cut list.
- [x] **Can five team members work in parallel?** Yes, non-overlapping directory ownership with frozen `shared/types.ts`.
- [x] **Is the demo story compelling?** Yes, Sharma Manufacturing's 6 deliberate test cases tell a cohesive, end-to-end MSME story.
- [x] **Can the application demonstrate actual working functionality rather than static mockups?** Yes, live CRUD, CSV import, rule execution, balanced statements, and interactive scenario calculations.
