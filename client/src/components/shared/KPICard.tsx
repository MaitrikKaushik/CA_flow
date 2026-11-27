import React from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import type { KPIMetric } from '@/types/caflow';
import { cn, formatINR } from '@/utils/formatters';
import { CurrencyDisplay } from './CurrencyDisplay';

interface KPICardProps {
  metric: KPIMetric;
  icon?: React.ReactNode;
  sparkline?: number[];
}

export function KPICard({ metric, icon, sparkline }: KPICardProps) {
  const TrendIcon =
    metric.trendDirection === 'up'
      ? ArrowUpRight
      : metric.trendDirection === 'down'
      ? ArrowDownRight
      : Minus;

  const badgeColors = metric.isPositiveTrend
    ? 'bg-emerald-50 text-[#15803D] border-emerald-200'
    : 'bg-amber-50 text-[#D97706] border-amber-200';

  const trendWord =
    metric.trendDirection === 'up' ? 'Up' : metric.trendDirection === 'down' ? 'Down' : 'Flat';

  const sparkPath = React.useMemo(() => {
    if (!sparkline || sparkline.length < 2) return null;
    const min = Math.min(...sparkline);
    const max = Math.max(...sparkline);
    const span = max - min || 1;
    const width = 76;
    const height = 24;
    return sparkline
      .map((val, idx) => {
        const x = (idx / (sparkline.length - 1)) * width;
        const y = height - ((val - min) / span) * (height - 4) - 2;
        return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [sparkline]);

  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#64748B]">{metric.label}</span>
        {icon && (
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-50 border border-[#E2E8F0] text-[#475569]">
            {icon}
          </div>
        )}
      </div>

      <div className="flex items-end justify-between gap-2">
        <div className="min-w-0">
          <div className="text-2xl font-semibold tracking-tight text-[#0F172A]">
            <CurrencyDisplay paise={metric.amountPaise} />
          </div>
          <div className="mt-1 text-[11px] text-[#64748B] truncate">{metric.subtitle}</div>
        </div>
        {sparkPath && (
          <svg
            width="76"
            height="24"
            viewBox="0 0 76 24"
            aria-hidden="true"
            className="shrink-0 overflow-visible"
          >
            <path
              d={sparkPath}
              fill="none"
              stroke={metric.isPositiveTrend ? '#15803D' : '#D97706'}
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium tabular-nums',
            badgeColors
          )}
          title={`${trendWord} ${metric.changePercent.toFixed(1)}%`}
        >
          <TrendIcon className="h-3 w-3" />
          <span>{trendWord}</span>
          <span>
            {metric.changePercent > 0
              ? `+${metric.changePercent.toFixed(1)}%`
              : `${metric.changePercent.toFixed(1)}%`}
          </span>
        </span>
        <span className="text-[11px] text-[#64748B] truncate">
          {metric.comparisonLabel} ({formatINR(metric.previousAmountPaise, { compact: true })})
        </span>
      </div>
    </div>
  );
}
