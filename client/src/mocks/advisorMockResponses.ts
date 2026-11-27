import type { BusinessDemoDataset } from '@/mocks/sharmaDemoData';
import type { AdvisorMessage } from '@/types/caflow';
import { formatINR } from '@/utils/formatters';

export const SUGGESTED_ADVISOR_QUESTIONS = [
  'Why is our cash low even though sales grew 84%?',
  'Which audit and GST issues need immediate attention?',
  'How can we improve our Financial Health Score?',
  'What happens if we recover 60% of overdue receivables?',
];

export const INITIAL_ADVISOR_MESSAGES: AdvisorMessage[] = [
  {
    id: 'msg-welcome',
    sender: 'ADVISOR',
    timestamp: '10:15 AM',
    content:
      'Hello! I am the CAFlow AI Financial Advisor (Simulated Demo Mode). Ask me about your active business’s cash flow, overdue invoices, GST mismatches, or budget variances.',
    verifiedFacts: [
      'Responses are grounded in the active business’s live demo summary.',
      'All calculations remain deterministic in CAFlow without live Gemini API calls.',
    ],
    interpretations: [
      'Use suggested questions below or type a custom question to inspect structured facts, interpretation, and next steps.',
    ],
    nextSteps: [
      'Switch businesses in the Topbar or resolve an exception to see updated context reflected here.',
    ],
  },
];

export function generateMockAdvisorReply(
  question: string,
  businessName?: string,
  dataset?: BusinessDemoDataset
): AdvisorMessage {
  const q = question.toLowerCase();
  const biz = businessName ?? 'Sharma Manufacturing';
  const health = dataset?.healthScore;
  const openRisks = dataset?.riskFindings.filter((r) => r.status !== 'RESOLVED') ?? [];
  const cashKpi = dataset?.kpis.find((k) => k.id === 'kpi-cash');
  const arKpi = dataset?.kpis.find((k) => k.id === 'kpi-receivables');
  const revKpi = dataset?.kpis.find((k) => k.id === 'kpi-revenue');

  if (dataset && businessName && !businessName.toLowerCase().includes('sharma')) {
    return {
      id: `msg-${Date.now()}`,
      sender: 'ADVISOR',
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      content: `Live demo summary for ${biz}: Health Score is ${health?.score ?? 84}/100 (${health?.riskClassification ?? 'Low Risk'}).`,
      verifiedFacts: [
        `Total Revenue: ${formatINR(revKpi?.amountPaise ?? 82_000_000)}`,
        `Cash & Bank: ${formatINR(cashKpi?.amountPaise ?? 31_200_000)}`,
        `Open Receivables: ${formatINR(arKpi?.amountPaise ?? 12_400_000)} (${arKpi?.comparisonLabel ?? 'low overdue'})`,
        `Open Exceptions: ${openRisks.length}`,
      ],
      interpretations: [
        `${biz} maintains healthy liquidity and disciplined credit terms in this demo dataset.`,
      ],
      nextSteps:
        openRisks.length > 0
          ? openRisks.slice(0, 2).map((r) => r.whatToDo[0] ?? r.title)
          : ['Continue weekly bank reconciliation and monthly GSTR-3B review.'],
    };
  }

  if (q.includes('cash') || q.includes('sales') || q.includes('84')) {
    return {
      id: `msg-${Date.now()}`,
      sender: 'ADVISOR',
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      content:
        'Sharma Manufacturing is profitable on paper, but working capital is trapped in uncollected customer invoices and excess operating outflows.',
      verifiedFacts: [
        'Monthly sales rose from ₹2,50,000 (Aug) to ₹4,60,000 (Nov), totaling ₹14,00,000.',
        '₹3,89,400 sits in Accounts Receivable, of which ₹2,12,400 (INV-101 & INV-103) is overdue > 30 days.',
        'Outflows include a ₹12,000 duplicate payout (PAY-202) and ₹16,500 Freight budget overspend in Nov.',
      ],
      interpretations: [
        'Accrual profit recognizes revenue at billing, whereas bank cash only increases when customers pay.',
        'Extending 60+ day credit while paying suppliers and freight immediately created a negative Nov operating cash flow (-₹34,000).',
      ],
      nextSteps: [
        'Prioritise collection of ₹1,18,000 from Kiran Distributors (71 days overdue) and ₹94,400 from Metro Retail Hub.',
        'Recover the ₹12,000 duplicate payment from Bharat Steel Traders.',
        'Cap ad-hoc urgent freight dispatches to bring 5100 Freight back toward the ₹25,000 monthly budget.',
      ],
    };
  }

  if (q.includes('gst') || q.includes('audit') || q.includes('duplicate') || q.includes('issue')) {
    return {
      id: `msg-${Date.now()}`,
      sender: 'ADVISOR',
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      content:
        'Three internal assurance findings require accountant review before closing November books or preparing GST summaries.',
      verifiedFacts: [
        'Critical: Duplicate ₹12,000 NEFT payment (PAY-201 & PAY-202) to Bharat Steel Traders.',
        'High: ₹5,000 unmatched HDFC bank debit (BANK-TXN-019) missing from Ledger 1010.',
        'High: ₹1,800 ITC mismatch on BILL-107 (Apex Packaging) between Purchase Register and sample GSTR-2B.',
      ],
      interpretations: [
        'Leaving BANK-TXN-019 unposted overstates book bank balance by ₹5,000.',
        'Claiming ₹1,800 ITC not reflected in GSTR-2B may require reversal under GST rules unless the supplier amends their return.',
      ],
      nextSteps: [
        'Open Audit & Exceptions to review PAY-201/PAY-202 and record vendor recovery.',
        'Match or post BANK-TXN-019 in Bank Reconciliation.',
        'Review BILL-107 with your Chartered Accountant before final GSTR-3B tax preparation.',
      ],
    };
  }

  if (q.includes('score') || q.includes('health') || q.includes('61') || q.includes('recover') || q.includes('overdue')) {
    return {
      id: `msg-${Date.now()}`,
      sender: 'ADVISOR',
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      content:
        'Resolving overdue collections and clearing open audit exceptions can materially improve both cash runway and your 61/100 Health Score.',
      verifiedFacts: [
        'Current Pillar Scores: Cash Flow 15/25, Profitability 17/20, Receivables 9/20, Compliance 11/20, Expenses 9/15.',
        'Recovering 60% of the ₹2,12,400 overdue AR brings in ₹1,27,440 of immediate bank liquidity.',
      ],
      interpretations: [
        'Receivables and Compliance account for 19 of the 39 points deducted from a 100/100 score.',
      ],
      nextSteps: [
        'Simulate "Optimistic Collection Recovery" inside Forecast & Scenarios to view 90-day cash trajectory.',
        'Resolve the 3 open Audit & Tax exceptions to lift Compliance & Audit readiness.',
      ],
    };
  }

  return {
    id: `msg-${Date.now()}`,
    sender: 'ADVISOR',
    timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    content:
      'Based on Sharma Manufacturing’s current demo summary, revenue momentum is strong while collections, freight costs, and 3 audit exceptions need immediate attention.',
    verifiedFacts: [
      'Total Revenue (Aug–Nov): ₹14,00,000 | Net Profit: ₹2,68,500 | Cash & Bank: ₹1,94,000.',
      'Priority Exposure: ₹2,12,400 overdue AR, ₹12,000 duplicate payout, ₹5,000 bank mismatch, ₹1,800 GST ITC mismatch.',
    ],
    interpretations: [
      'This simulated response summarises deterministic figures from your local workspace without external AI calls.',
    ],
    nextSteps: [
      'Inspect the 4 Priority Risk Alerts on the Executive Dashboard or test cash recovery levers in Forecast & Scenarios.',
    ],
  };
}
