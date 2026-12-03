import React from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import type { KPIMetric } from '@/types/caflow';
import { cn, formatINR } from '@/utils/formatters';
import { CurrencyDisplay } from './CurrencyDisplay';
import { HelpTooltip } from './HelpTooltip';

interface KPICardProps {
  metric: KPIMetric;
  icon?: React.ReactNode;
  sparkline?: number[];
  tooltipDef?: string;
  tooltipFormula?: string;
}

const DEFAULT_TOOLTIPS: Record<string, { def: string; formula: string }> = {
  'Total Revenue': {
    def: 'Total value of customer sales invoices recognized on an accrual basis during the period.',
    formula: 'Sum of recognized Sales Invoices (taxable value)',
  },
  'Net Profit': {
    def: 'Income remaining after deducting production, operating, freight, and administrative expenditures.',
    formula: 'Revenue - Operating Expenses',
  },
  'Cash & Bank': {
    def: 'Immediately available operating bank balances across current accounts and liquid reserves.',
    formula: 'Cash in Hand (1000) + HDFC Current A/c (1010)',
  },
  'Receivables': {
    def: 'Total outstanding balances owed by customers on delivered goods pending bank collection.',
    formula: 'Sum of Open Customer Invoices (gross with GST)',
  },
};

export function KPICard({ metric, icon, sparkline, tooltipDef, tooltipFormula }: KPICardProps) {
  const TrendIcon =
    metric.trendDirection === 'up'
      ? ArrowUpRight
      : metric.trendDirection === 'down'
      ? ArrowDownRight
      : Minus;

  const defaultMeta = DEFAULT_TOOLTIPS[metric.label] || {
    def: metric.subtitle,
    formula: 'Period aggregation',
  };
  const def = tooltipDef || defaultMeta.def;
  const formula = tooltipFormula || defaultMeta.formula;

  const badgeColors = metric.isPositiveTrend
    ? 'bg-[#E7F6F5] text-[#178F86] border-[#B5E7E3]'
    : 'bg-[#FBF6EB] text-[#B88728] border-[#F1E0B8]';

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
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_3px_rgba(23,50,79,0.03)] flex flex-col justify-between gap-3 hover:border-slate-300 transition-all">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-xs font-medium text-[#64748B] truncate">{metric.label}</span>
          <HelpTooltip term={metric.label} definition={def} formula={formula} />
        </div>
        {icon && (
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#DCE8F2]/50 border border-[#C3D8E8] text-[#17324F]">
            {icon}
          </div>
        )}
      </div>

      <div className="flex items-end justify-between gap-2">
        <div className="min-w-0">
          <div className="text-2xl font-bold tracking-tight text-[#17324F]">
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
              stroke={metric.isPositiveTrend ? '#178F86' : '#D6A84B'}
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
