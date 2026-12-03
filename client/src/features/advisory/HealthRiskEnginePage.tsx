import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CurrencyDisplay } from '@/components/shared/CurrencyDisplay';
import { DisclaimerBanner } from '@/components/shared/DisclaimerBanner';
import { FinancialHealthCard } from '@/components/shared/FinancialHealthCard';
import { PageHeader } from '@/components/shared/PageHeader';
import { PageHelpDrawer } from '@/components/shared/PageHelpDrawer';
import { StatusBadge, getStatusTone } from '@/components/ui/StatusBadge';
import { useAppState } from '@/context/AppStateContext';

export function HealthRiskEnginePage() {
  const { dataset } = useAppState();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financial Intelligence & Risk Engine"
        description="Unified 5-pillar diagnosis, quantified financial exposure, and verified root-cause action plans"
        badge="Flagship Feature — Financial Intelligence"
      />

      <PageHelpDrawer
        title="5-Pillar Health & Risk Engine"
        purpose="Computes an explainable 0-100 Financial Health Score and generates 5-part root cause diagnostics linking deductions to verified accounting records."
        metrics={[
          { name: 'Composite Health Score', desc: 'Weighted sum across Cash Flow (25), Profitability (20), Receivables (20), Compliance (20), and Budgets (15).' },
          { name: 'Risk Classifications', desc: 'Low Risk (≥80), Moderate Risk (60-79), Elevated Risk (40-59), Critical Risk (<40).' },
          { name: '5-Part Diagnosis', desc: '1. What happened, 2. What is wrong, 3. Why it matters, 4. What could happen next, 5. What to do.' },
        ]}
        steps={[
          'Inspect the 5 pillar scores to see which areas fall into Moderate or At Risk.',
          'Review the itemized risk findings and quantify financial exposure.',
          'Click on recommended action steps to navigate directly to the relevant resolution queue.',
        ]}
        limitations="Health scores and risk diagnostics update deterministically based on real ledger balances and verified exception states."
      />

      <DisclaimerBanner
        variant="regulatory"
        message="CAFlow Financial Intelligence: Deterministic multi-module diagnosis combining general ledger balances, unpaid customer invoices, bank statement lines, and GST reconciliations."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <FinancialHealthCard health={dataset.healthScore} />
        </div>

        <div className="xl:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {dataset.healthScore.pillars.map((pillar) => (
            <div
              key={pillar.id}
              className="rounded-lg border border-[#E2E8F0] bg-white p-4 flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#0F172A]">{pillar.name}</span>
                <StatusBadge label={pillar.status.replace('_', ' ')} tone={getStatusTone(pillar.status)} />
              </div>
              <div className="text-2xl font-bold tabular-nums text-[#0F172A]">
                {pillar.score} <span className="text-xs font-normal text-[#64748B]">/ {pillar.maxScore} pts</span>
              </div>
              <p className="text-xs text-[#475569]">{pillar.summary}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 5-Part Explainable Findings */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A]">
            Detected Problems, Consequences & Recommended Actions
          </h2>
          <p className="text-xs text-[#64748B]">
            Structured 5-part diagnosis linking every risk score deduction to verifiable records
          </p>
        </div>

        <div className="space-y-4">
          {dataset.riskFindings.map((finding) => (
            <div
              key={finding.id}
              className="rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-4"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge label={finding.severity} tone={getStatusTone(finding.severity)} />
                    <StatusBadge label={finding.module} tone="brand" />
                    <span className="font-mono text-[11px] text-[#64748B]">
                      {finding.linkedRecords.join(' · ')}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-semibold text-[#0F172A]">
                    {finding.title}
                  </h3>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <div className="text-[11px] uppercase tracking-wider text-[#64748B]">
                    Quantified Exposure
                  </div>
                  <div className="text-lg font-semibold text-[#0F172A]">
                    <CurrencyDisplay paise={finding.amountPaise} />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-md border border-slate-200 bg-slate-50/70 p-3 text-xs space-y-1">
                  <div className="font-semibold text-[#0F172A]">1. What happened?</div>
                  <p className="text-[#475569] leading-relaxed">{finding.whatHappened}</p>
                </div>
                <div className="rounded-md border border-slate-200 bg-slate-50/70 p-3 text-xs space-y-1">
                  <div className="font-semibold text-[#0F172A]">2. What is wrong?</div>
                  <p className="text-[#475569] leading-relaxed">{finding.whatIsWrong}</p>
                </div>
                <div className="rounded-md border border-slate-200 bg-slate-50/70 p-3 text-xs space-y-1">
                  <div className="font-semibold text-[#0F172A]">3. Why does it matter?</div>
                  <p className="text-[#475569] leading-relaxed">{finding.whyItMatters}</p>
                </div>
                <div className="rounded-md border border-slate-200 bg-slate-50/70 p-3 text-xs space-y-1">
                  <div className="font-semibold text-[#0F172A]">4. What could happen next?</div>
                  <p className="text-[#475569] leading-relaxed">{finding.whatCouldHappenNext}</p>
                </div>
              </div>

              <div className="rounded-md border border-blue-200 bg-blue-50/50 p-3.5">
                <div className="text-xs font-semibold text-[#1E40AF] mb-2">
                  5. What should the business owner do?
                </div>
                <ul className="space-y-1.5">
                  {finding.whatToDo.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-[#0F172A]">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E40AF]" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex justify-end">
                <Link
                  to={finding.targetRoute}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1E40AF] hover:underline"
                >
                  <span>Open supporting module screen</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
