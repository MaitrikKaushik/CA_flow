import { ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { HealthScoreSummary, RiskFinding } from '@/types/caflow';
import { cn, formatINR } from '@/utils/formatters';
import { StatusBadge } from '@/components/ui/StatusBadge';

interface FinancialHealthCardProps {
  health: HealthScoreSummary;
  topRisks?: RiskFinding[];
  compact?: boolean;
}

export function FinancialHealthCard({
  health,
  topRisks = [],
  compact = false,
}: FinancialHealthCardProps) {
  const scoreColor =
    health.score >= 80
      ? 'text-[#15803D]'
      : health.score >= 60
      ? 'text-[#D97706]'
      : 'text-[#DC2626]';

  const barColor =
    health.score >= 80
      ? 'bg-[#15803D]'
      : health.score >= 60
      ? 'bg-[#D97706]'
      : 'bg-[#DC2626]';

  const badgeTone =
    health.score >= 80 ? 'positive' : health.score >= 60 ? 'warning' : 'critical';

  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between h-full">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-[#0F172A]">Financial Health Score</h2>
              <StatusBadge label="Demo Data" tone="neutral" />
            </div>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Deterministic 5-pillar assessment (illustrative demo metrics)
            </p>
          </div>
          <StatusBadge
            label={health.riskClassification}
            tone={badgeTone}
            icon={<ShieldAlert className="h-3 w-3" />}
          />
        </div>

        <div className="mt-4 flex items-end justify-between gap-4">
          <div className="flex items-baseline gap-1.5">
            <span className={cn('text-4xl font-bold tracking-tight tabular-nums', scoreColor)}>
              {health.score}
            </span>
            <span className="text-sm font-medium text-[#64748B]">/ {health.maxScore}</span>
          </div>
          <Link
            to="/advisory/health"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1E40AF] hover:underline"
          >
            <span>Inspect breakdown</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={cn('h-full rounded-full transition-all', barColor)}
            style={{ width: `${Math.min(100, Math.max(0, health.score))}%` }}
          />
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#475569]">{health.summary}</p>
      </div>

      <div className={cn('mt-4 space-y-2.5 pt-4 border-t border-slate-100', compact && 'mt-3 pt-3')}>
        {health.pillars.map((pillar) => {
          const pct = Math.round((pillar.score / pillar.maxScore) * 100);
          const fill =
            pillar.status === 'HEALTHY'
              ? 'bg-[#15803D]'
              : pillar.status === 'MODERATE'
              ? 'bg-[#D97706]'
              : 'bg-[#DC2626]';
          return (
            <div key={pillar.id} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#0F172A]">{pillar.name}</span>
                <span className="tabular-nums text-[#475569]">
                  {pillar.score}/{pillar.maxScore}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div className={cn('h-full rounded-full', fill)} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      {topRisks.length > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Top Contributing Risks & Next Steps
          </div>
          <div className="space-y-1.5">
            {topRisks.slice(0, 3).map((risk) => (
              <Link
                key={risk.id}
                to={risk.targetRoute}
                className="flex items-start justify-between gap-2 rounded-md border border-slate-100 bg-slate-50/70 px-2.5 py-1.5 text-xs hover:border-[#1E40AF]/40 hover:bg-blue-50/30 transition-colors"
              >
                <div className="flex items-start gap-1.5 min-w-0">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E40AF]" />
                  <div className="min-w-0">
                    <div className="font-medium text-[#0F172A] truncate">{risk.title}</div>
                    {risk.whatToDo[0] && (
                      <div className="text-[11px] text-[#64748B] truncate">
                        Next: {risk.whatToDo[0]}
                      </div>
                    )}
                  </div>
                </div>
                <span className="shrink-0 font-semibold tabular-nums text-[#0F172A]">
                  {formatINR(risk.amountPaise, { compact: true })}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
