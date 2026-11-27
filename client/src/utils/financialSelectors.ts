import type { BusinessDemoDataset } from '@/mocks/sharmaDemoData';
import type { HealthPillar, HealthScoreSummary, KPIMetric } from '@/types/caflow';

export interface WorkingCapitalSummary {
  netWorkingCapitalPaise: number;
  totalReceivablesPaise: number;
  overdueReceivablesPaise: number;
  totalPayablesPaise: number;
  dsoDays: number;
  dpoDays: number;
  overspentBudget: {
    category: string;
    budgetPaise: number;
    actualPaise: number;
    overPct: number;
  } | null;
}

/**
 * Deterministically computes the 5-pillar Financial Health Score (0-100)
 * from live dataset state (cash flow, profit, invoices, audit/recon, budgets).
 */
export function computeHealthScore(dataset: BusinessDemoDataset): HealthScoreSummary {
  const totalRevenuePaise = dataset.monthlyCashFlow.reduce((s, m) => s + m.revenuePaise, 0);
  const totalExpensesPaise = dataset.monthlyCashFlow.reduce((s, m) => s + m.expensesPaise, 0);
  const netProfitPaise = totalRevenuePaise - totalExpensesPaise;
  const netMarginPct = totalRevenuePaise > 0 ? (netProfitPaise / totalRevenuePaise) * 100 : 0;

  const lastMonthCF =
    dataset.monthlyCashFlow[dataset.monthlyCashFlow.length - 1]?.cashFlowPaise ?? 0;

  // 1. Cash Flow Health (25 pts)
  let cashScore = 25;
  if (lastMonthCF < 0 && netProfitPaise > 0) cashScore -= 6;
  const cashAcc = dataset.accounts.find((a) => a.code === '1000')?.balancePaise ?? 0;
  const bankAcc = dataset.accounts.find((a) => a.code === '1010')?.balancePaise ?? 0;
  const totalCash = cashAcc + bankAcc;
  if (totalCash < 25_000_000) cashScore -= 4;
  cashScore = Math.max(0, Math.min(25, cashScore));

  // 2. Profitability (20 pts)
  let profitScore = 20;
  if (netMarginPct < 15) profitScore -= 4;
  else if (netMarginPct < 20) profitScore -= 3;
  if (netMarginPct < 5) profitScore -= 6;
  profitScore = Math.max(0, Math.min(20, profitScore));

  // 3. Receivables (20 pts)
  const totalAr = dataset.invoices.reduce(
    (s, inv) => s + Math.max(0, inv.totalPaise - inv.paidPaise),
    0
  );
  const overdueAr = dataset.invoices
    .filter((inv) => inv.status === 'OVERDUE')
    .reduce((s, inv) => s + Math.max(0, inv.totalPaise - inv.paidPaise), 0);
  const overduePct = totalAr > 0 ? (overdueAr / totalAr) * 100 : 0;
  let arScore = 20;
  if (overduePct > 10) {
    arScore -= Math.min(11, Math.round((overduePct - 10) / 4));
  }
  arScore = Math.max(0, Math.min(20, arScore));

  // 4. Compliance & Audit (20 pts)
  const openCritical = dataset.riskFindings.filter(
    (r) => r.module === 'AUDIT' && r.severity === 'CRITICAL' && r.status !== 'RESOLVED' && r.status !== 'DISMISSED'
  ).length;
  const openHighAudit = dataset.riskFindings.filter(
    (r) => r.module === 'AUDIT' && r.severity === 'HIGH' && r.status !== 'RESOLVED' && r.status !== 'DISMISSED'
  ).length;
  const unmatchedBank = dataset.bankReconItems.filter(
    (b) => b.source === 'BANK' && b.status === 'UNMATCHED'
  ).length;
  const gstMismatch = dataset.gstReconRows.filter((g) => g.atRiskItcPaise > 0).length;

  let complianceScore = 20;
  complianceScore -= openCritical * 4;
  complianceScore -= openHighAudit * 2;
  complianceScore -= unmatchedBank * 1;
  if (gstMismatch > 0 && openHighAudit === 0) complianceScore -= 2;
  complianceScore = Math.max(0, Math.min(20, complianceScore));

  // 5. Expenses & Budgets (15 pts)
  const overspentCats = dataset.budgets.filter((b) => b.actualPaise > b.budgetPaise);
  const warningCats = dataset.budgets.filter(
    (b) => b.actualPaise <= b.budgetPaise && b.actualPaise / Math.max(1, b.budgetPaise) >= 0.9
  );
  let expenseScore = 15 - overspentCats.length * 5 - warningCats.length * 1;
  expenseScore = Math.max(0, Math.min(15, expenseScore));

  const pillars: HealthPillar[] = [
    {
      id: 'cash-flow',
      name: 'Cash Flow Health',
      score: cashScore,
      maxScore: 25,
      status: cashScore >= 20 ? 'HEALTHY' : cashScore >= 14 ? 'MODERATE' : 'AT_RISK',
      summary:
        lastMonthCF < 0
          ? 'Latest month operating cash turned negative despite accrual profit.'
          : 'Positive operating cash flow with healthy reserve buffer.',
    },
    {
      id: 'profitability',
      name: 'Profitability',
      score: profitScore,
      maxScore: 20,
      status: profitScore >= 16 ? 'HEALTHY' : profitScore >= 11 ? 'MODERATE' : 'AT_RISK',
      summary: `${netMarginPct.toFixed(1)}% net margin across operating revenue.`,
    },
    {
      id: 'receivables',
      name: 'Receivables',
      score: arScore,
      maxScore: 20,
      status: arScore >= 16 ? 'HEALTHY' : arScore >= 11 ? 'MODERATE' : 'AT_RISK',
      summary:
        overdueAr > 0
          ? `${overduePct.toFixed(1)}% of AR is overdue past due dates.`
          : 'All customer invoices are current.',
    },
    {
      id: 'compliance',
      name: 'Compliance & Audit',
      score: complianceScore,
      maxScore: 20,
      status: complianceScore >= 16 ? 'HEALTHY' : complianceScore >= 11 ? 'MODERATE' : 'AT_RISK',
      summary:
        openCritical + openHighAudit + unmatchedBank === 0
          ? 'All audit exceptions and bank lines reconciled.'
          : `${openCritical + openHighAudit} open audit findings & ${unmatchedBank} unmatched bank item(s).`,
    },
    {
      id: 'expenses',
      name: 'Expenses & Budgets',
      score: expenseScore,
      maxScore: 15,
      status: expenseScore >= 12 ? 'HEALTHY' : expenseScore >= 9 ? 'MODERATE' : 'AT_RISK',
      summary:
        overspentCats.length > 0
          ? `${overspentCats[0].category} exceeded monthly budget.`
          : 'All expense categories within monthly budget.',
    },
  ];

  const totalScore = Math.max(
    0,
    Math.min(100, pillars.reduce((sum, p) => sum + p.score, 0))
  );

  const riskClassification: HealthScoreSummary['riskClassification'] =
    totalScore >= 80
      ? 'Low Risk'
      : totalScore >= 60
      ? 'Moderate Risk'
      : totalScore >= 40
      ? 'Elevated Risk'
      : 'Critical Risk';

  const summary =
    totalScore >= 80
      ? 'Healthy liquidity, disciplined collections, and minimal audit exceptions keep operations resilient.'
      : 'Revenue growth is offset by overdue receivables, open audit/reconciliation exceptions, or category budget overruns.';

  return {
    score: totalScore,
    maxScore: 100,
    riskClassification,
    summary,
    pillars,
  };
}

export function computeWorkingCapitalSummary(
  dataset: BusinessDemoDataset
): WorkingCapitalSummary {
  const currentAssetCodes = new Set(['1000', '1010', '1100', '1200']);
  const currentLiabCodes = new Set(['2000', '2100']);

  const currentAssets = dataset.accounts
    .filter((a) => currentAssetCodes.has(a.code))
    .reduce((s, a) => s + a.balancePaise, 0);
  const currentLiabs = dataset.accounts
    .filter((a) => currentLiabCodes.has(a.code))
    .reduce((s, a) => s + a.balancePaise, 0);

  const totalReceivablesPaise = dataset.invoices.reduce(
    (s, inv) => s + Math.max(0, inv.totalPaise - inv.paidPaise),
    0
  );
  const overdueReceivablesPaise = dataset.invoices
    .filter((inv) => inv.status === 'OVERDUE')
    .reduce((s, inv) => s + Math.max(0, inv.totalPaise - inv.paidPaise), 0);

  const totalPayablesPaise =
    dataset.accounts.find((a) => a.code === '2000')?.balancePaise ?? 0;

  const totalRevenuePaise = dataset.monthlyCashFlow.reduce((s, m) => s + m.revenuePaise, 0);
  const cogsPaise = dataset.accounts.find((a) => a.code === '5000')?.balancePaise ?? 0;

  // 122-day demo window (Aug 1 – Nov 30)
  const dsoDays =
    totalRevenuePaise > 0 ? Math.round((totalReceivablesPaise / totalRevenuePaise) * 122) : 0;
  const dpoDays =
    cogsPaise > 0 ? Math.round((totalPayablesPaise / cogsPaise) * 122) : 0;

  const overspent = dataset.budgets
    .filter((b) => b.actualPaise > b.budgetPaise)
    .sort((a, b) => b.actualPaise - b.budgetPaise - (a.actualPaise - a.budgetPaise))[0];

  return {
    netWorkingCapitalPaise: currentAssets - currentLiabs,
    totalReceivablesPaise,
    overdueReceivablesPaise,
    totalPayablesPaise,
    dsoDays,
    dpoDays,
    overspentBudget: overspent
      ? {
          category: overspent.category,
          budgetPaise: overspent.budgetPaise,
          actualPaise: overspent.actualPaise,
          overPct: Math.round(((overspent.actualPaise - overspent.budgetPaise) / overspent.budgetPaise) * 100),
        }
      : null,
  };
}

export function syncKPIsWithAccounts(dataset: BusinessDemoDataset): KPIMetric[] {
  const cashAcc = dataset.accounts.find((a) => a.code === '1000')?.balancePaise ?? 0;
  const bankAcc = dataset.accounts.find((a) => a.code === '1010')?.balancePaise ?? 0;
  const totalCashPaise = cashAcc + bankAcc;

  const openArPaise = dataset.invoices.reduce(
    (s, inv) => s + Math.max(0, inv.totalPaise - inv.paidPaise),
    0
  );
  const overdueArPaise = dataset.invoices
    .filter((inv) => inv.status === 'OVERDUE')
    .reduce((s, inv) => s + Math.max(0, inv.totalPaise - inv.paidPaise), 0);
  const openInvCount = dataset.invoices.filter((inv) => inv.status !== 'PAID').length;

  return dataset.kpis.map((kpi) => {
    if (kpi.id === 'kpi-cash') {
      const diffPct =
        kpi.previousAmountPaise > 0
          ? Number((((totalCashPaise - kpi.previousAmountPaise) / kpi.previousAmountPaise) * 100).toFixed(1))
          : 0;
      return {
        ...kpi,
        amountPaise: totalCashPaise,
        changePercent: diffPct,
        trendDirection: diffPct > 0 ? 'up' : diffPct < 0 ? 'down' : 'flat',
        isPositiveTrend: diffPct >= 0,
      };
    }
    if (kpi.id === 'kpi-receivables') {
      return {
        ...kpi,
        amountPaise: openArPaise,
        isPositiveTrend: overdueArPaise === 0,
        comparisonLabel:
          overdueArPaise > 0
            ? `₹${Math.round(overdueArPaise / 100).toLocaleString('en-IN')} overdue`
            : 'No overdue AR',
        subtitle: `${openInvCount} open customer invoice${openInvCount === 1 ? '' : 's'}`,
      };
    }
    return kpi;
  });
}
