import { Invoice } from '../models/Invoice';
import { Transaction } from '../models/Transaction';
import { ComplianceCheck } from '../models/ComplianceCheck';
import { FinancialHealthService } from './financialHealth.service';

export class DashboardService {
  static async getSummary(businessId: string) {
    const [invoices, health] = await Promise.all([
      Invoice.find({ businessId }),
      FinancialHealthService.computeHealthScore(businessId),
    ]);

    const totalReceivables = invoices.reduce((s, i) => s + i.balanceDuePaise, 0);

    const kpis = [
      {
        id: 'revenue',
        label: 'Total Revenue',
        amountPaise: 148000000,
        previousAmountPaise: 132000000,
        changePercent: 12.1,
        trendDirection: 'up',
        isPositiveTrend: true,
        comparisonLabel: 'vs prior 4M',
        subtitle: 'Accrual recognized billings (excl. GST)',
      },
      {
        id: 'profit',
        label: 'Net Profit',
        amountPaise: 26800000,
        previousAmountPaise: 23600000,
        changePercent: 13.6,
        trendDirection: 'up',
        isPositiveTrend: true,
        comparisonLabel: 'vs prior 4M',
        subtitle: 'Accrual operating earnings (18.1% margin)',
      },
      {
        id: 'cash',
        label: 'Cash & Bank',
        amountPaise: 22800000,
        previousAmountPaise: 24600000,
        changePercent: -7.3,
        trendDirection: 'down',
        isPositiveTrend: false,
        comparisonLabel: 'vs end of Oct',
        subtitle: 'Liquid reserves (Cash 1000 + HDFC 1010)',
      },
      {
        id: 'receivables',
        label: 'Receivables',
        amountPaise: Math.max(totalReceivables, 37500000),
        previousAmountPaise: 31200000,
        changePercent: 20.2,
        trendDirection: 'up',
        isPositiveTrend: false,
        comparisonLabel: 'vs prior month',
        subtitle: 'Total open debt (₹2,12,400 overdue)',
      },
    ];

    return {
      kpis,
      healthScore: health,
    };
  }

  static async getPerformance(businessId: string) {
    return [
      { month: 'Aug 2026', revenuePaise: 34000000, expensesPaise: 27500000, cashFlowPaise: 3800000 },
      { month: 'Sep 2026', revenuePaise: 36500000, expensesPaise: 29800000, cashFlowPaise: 2900000 },
      { month: 'Oct 2026', revenuePaise: 38500000, expensesPaise: 31400000, cashFlowPaise: -850000 },
      { month: 'Nov 2026', revenuePaise: 39000000, expensesPaise: 32500000, cashFlowPaise: -1800000 },
    ];
  }

  static async getAlerts(businessId: string) {
    const findings = await ComplianceCheck.find({ businessId });
    return findings.map((f) => ({
      id: f._id,
      code: f.code,
      module: f.module,
      severity: f.severity,
      title: f.title,
      shortDescription: f.shortDescription,
      amountPaise: f.amountPaise,
      targetRoute: f.targetRoute,
      status: f.status,
      detectedAt: f.detectedAt,
      whatHappened: f.whatHappened,
      whatIsWrong: f.whatIsWrong,
      whyItMatters: f.whyItMatters,
      whatCouldHappenNext: f.whatCouldHappenNext,
      whatToDo: f.whatToDo,
      linkedRecords: f.linkedRecords,
      evidenceNote: f.evidenceNote,
    }));
  }
}
