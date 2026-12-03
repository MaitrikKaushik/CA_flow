import { AlertCircle, AlertTriangle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { RiskFinding } from '@/types/caflow';
import { cn } from '@/utils/formatters';
import { CurrencyDisplay } from './CurrencyDisplay';
import { StatusBadge, getStatusTone } from '@/components/ui/StatusBadge';

interface RiskAlertProps {
  finding: RiskFinding;
}

export function RiskAlert({ finding }: RiskAlertProps) {
  const isCritical = finding.severity === 'CRITICAL';
  const Icon = isCritical ? AlertCircle : AlertTriangle;

  return (
    <div
      className={cn(
        'rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_3px_rgba(23,50,79,0.03)] flex flex-col justify-between gap-3 border-l-4 hover:border-slate-300 transition-all',
        isCritical ? 'border-l-[#DC2626]' : 'border-l-[#D6A84B]'
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div
            className={cn(
              'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
              isCritical ? 'bg-red-50 text-[#DC2626]' : 'bg-[#FBF6EB] text-[#D6A84B]'
            )}
          >
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge label={finding.severity} tone={getStatusTone(finding.severity)} />
              <StatusBadge label={finding.status.replace('_', ' ')} tone={getStatusTone(finding.status)} />
            </div>
            <h3 className="mt-1.5 text-sm font-semibold text-[#0F172A]">{finding.title}</h3>
            <p className="mt-0.5 text-xs text-[#64748B] leading-relaxed">
              {finding.shortDescription}
            </p>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="text-[11px] uppercase tracking-wider text-[#64748B]">Exposure</div>
          <div className="mt-0.5 text-sm font-semibold text-[#0F172A]">
            <CurrencyDisplay paise={finding.amountPaise} />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        <span className="text-[11px] text-[#64748B]">
          Refs: {finding.linkedRecords.join(', ')}
        </span>
        <Link
          to={finding.targetRoute}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#17324F] hover:text-[#178F86] hover:underline"
        >
          <span>Take Action</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
