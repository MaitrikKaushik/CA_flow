# CAFlow — Comprehensive User Guide & Operations Manual

## 1. Product Introduction
**CAFlow** is a modern financial management, internal verification, and compliance preparation platform tailored for Indian MSMEs, accountants, and reviewing Chartered Accountants.

### Core Problems Solved
- **Accrual vs. Cash Disconnect**: Disentangles invoiced paper revenue from real operating bank liquidity.
- **Hidden Audit Risks**: Continuously checks for duplicate vendor payouts, split payments below approval thresholds, and missing audit evidence.
- **GST ITC Leakage**: Bridges purchase books and supplier filings (sample GSTR-2B) to protect input tax credit claims before due dates.

### The Three Foundational Modules
1. **Module A — Accounting & Reporting**: Chart of accounts, general ledger, balanced journals, customer invoices, supplier bills, and automated P&L / Balance Sheet / Cash Flow statements.
2. **Module B — Auditing, Assurance & Taxation**: Continuous exception screening, bank reconciliation against ledger 1010, sample GSTR-2B matching, and chronological audit trail.
3. **Module C — Financial & Business Advisory**: 5-pillar Financial Health Score, budget variance tracking, DSO/DPO working capital analysis, and 90-day scenario projections.

---

## 2. Navigation & Global Controls
- **Sidebar**: Clean collapsible navigation grouped into Overview, Accounting, Audit & Tax, Advisory, Intelligence, Settings, and Help Center.
- **Business Selector**: Seamlessly switch between active MSME profiles (e.g., Sharma Manufacturing and Nanda Retail).
- **Financial Year Selector**: Sets active fiscal window (e.g., FY 2026–27).
- **Role Switching**:
  - `OWNER` (Rajesh Sharma): Unrestricted access to ledger, invoices, settings, and health engine.
  - `ACCOUNTANT` (Priya Verma): Full operational accounting, invoice creation, and bank reconciliation.
  - `REVIEWER` (CA Ananya Rao): Read-only ledger inspection, exception review, and audit trail validation.

---

## 3. Financial Metrics & Calculation Formulas

| Metric | Calculation / Formula | Interpretation |
| :--- | :--- | :--- |
| **Total Revenue** | $\sum \text{Sales Invoices (taxable value)}$ | Gross value of recognized business billings in the period. |
| **Net Profit** | $\text{Revenue} - \text{Operating Expenses}$ | Net income generated on an accrual basis. |
| **Operating Cash Flow** | $\text{Net Profit} \pm \Delta \text{Working Capital}$ | Actual liquidity produced; exposes delays when receivables grow faster than collections. |
| **DSO (Days Sales Outstanding)** | $(\text{Total Open AR} / \text{Period Revenue}) \times 122\text{ days}$ | Average duration to collect customer payments. Benchmark: $\le 35$ days. |
| **DPO (Days Payable Outstanding)** | $(\text{Total Open AP} / \text{COGS}) \times 122\text{ days}$ | Credit duration taken to settle vendor bills. |
| **Financial Health Score** | Sum of 5 Pillars (0 to 100 points) | Holistic solvency & risk score: Low ($\ge 80$), Moderate ($60-79$), Elevated ($40-59$), Critical ($<40$). |

### The 5 Health Pillars
1. **Cash Flow Health (25 pts)**: Penalizes negative monthly cash flow when net profit is positive.
2. **Profitability (20 pts)**: Evaluates net margin percentage thresholds.
3. **Receivables (20 pts)**: Penalizes overdue receivables exceeding 10% of total book debt.
4. **Compliance & Audit (20 pts)**: Deducts points for open critical exceptions and unreconciled bank statement lines.
5. **Expenses & Budgets (15 pts)**: Deducts points for departmental budget overruns.

---

## 4. Complete Status & Tag Glossary

| Status Label | Module Origin | Meaning | Recommended Action |
| :--- | :--- | :--- | :--- |
| **OPEN** | Audit & Exceptions | Anomaly detected by internal verification engine. | Inspect invoices and attach explanation. |
| **UNDER_REVIEW** | Audit & Exceptions | Investigation active by management or reviewer. | Gather proof or credit note from counterparty. |
| **RESOLVED** | Audit & Exceptions | Audit note recorded and issue settled. | No further action required. |
| **DISMISSED** | Audit & Exceptions | False positive marked by reviewer. | Retained in audit trail for transparency. |
| **MATCHED** | Bank / GST Recon | Entity record ties out with bank/GST statement. | Verified. |
| **UNMATCHED** | Bank / GST Recon | Bank transaction missing corresponding ledger voucher. | Create bank receipt/payment entry in ledger. |
| **AMOUNT_MISMATCH** | GST Recon | Books invoice amount differs from supplier GSTR-2B. | Contact vendor to amend GSTR-1 filing. |
| **OVERDUE** | Invoices & Bills | Payment overdue past contractual credit period. | Issue dunning notice or collection reminder. |
| **FLAGGED** | Ledger Transactions | Transaction flagged due to duplicate reference or gap. | Review in Audit & Exceptions screen. |

---

## 5. Walkthrough Guide (10-Step Operational Flow)
1. **Open Dashboard**: Check entity header, active fiscal year, and overall status.
2. **Review Core KPIs**: Compare Net Profit against Operating Cash Flow to spot liquidity timing gaps.
3. **Inspect Health Score**: Examine the 5-pillar breakdown and note any score deductions.
4. **Investigate Exceptions**: Open Audit & Exceptions to review duplicate payout alerts (e.g. PAY-201 vs PAY-202).
5. **Attach Evidence & Resolve**: Input justification note and mark exception as Resolved.
6. **Perform Bank Reconciliation**: Match HDFC Current Account statement lines with Ledger Account 1010.
7. **Perform GST Matching**: Review sample purchase register against GSTR-2B to verify ITC eligibility.
8. **Inspect Financial Statements**: Check Profit & Loss, Balance Sheet (Assets = Liabilities + Equity), and Cash Flow.
9. **Consult AI Financial Advisor**: Ask about overdue receivables or freight cost overruns to view grounded suggestions.
10. **Explore What-If Scenarios**: Adjust collection rate and expense reduction sliders in Forecast & Scenarios.

---

## 6. Regulatory Boundaries & Limitations
- **Not a Statutory Audit Certification**: CAFlow does not issue statutory audit reports or CA audit certifications under the Companies Act or Income Tax Act.
- **Not a Direct Filing Portal**: Does not submit returns directly to the GSTN portal, Income Tax portal, or MCA.
- **Client-Side Demo State**: The active demo runs client-side with mock datasets; refreshing or resetting restores initial demo conditions.
