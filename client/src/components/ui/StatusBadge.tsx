import React from 'react';
import { cn } from '@/utils/formatters';

export type BadgeTone = 'neutral' | 'brand' | 'positive' | 'warning' | 'critical' | 'info';

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  dot?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  brand: 'bg-blue-50 text-[#1E40AF] border-blue-200',
  positive: 'bg-emerald-50 text-[#15803D] border-emerald-200',
  warning: 'bg-amber-50 text-[#D97706] border-amber-200',
  critical: 'bg-red-50 text-[#DC2626] border-red-200',
  info: 'bg-sky-50 text-sky-700 border-sky-200',
};

const dotClasses: Record<BadgeTone, string> = {
  neutral: 'bg-slate-500',
  brand: 'bg-[#1E40AF]',
  positive: 'bg-[#15803D]',
  warning: 'bg-[#D97706]',
  critical: 'bg-[#DC2626]',
  info: 'bg-sky-600',
};

export function StatusBadge({
  label,
  tone = 'neutral',
  dot = false,
  icon,
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        toneClasses[tone],
        className
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dotClasses[tone])} />}
      {icon}
      <span>{label}</span>
    </span>
  );
}

export function getStatusTone(status: string): BadgeTone {
  const s = status.toUpperCase();
  if (['PAID', 'MATCHED', 'RESOLVED', 'COMPLETED', 'ON_TRACK', 'HEALTHY', 'POSTED'].includes(s)) {
    return 'positive';
  }
  if (['WARNING', 'DUE_SOON', 'UNDER_REVIEW', 'PARTIAL', 'MODERATE', 'UPCOMING'].includes(s)) {
    return 'warning';
  }
  if (
    ['CRITICAL', 'HIGH', 'OVERDUE', 'FLAGGED', 'UNMATCHED', 'AMOUNT_MISMATCH', 'OVERSPENT', 'OPEN', 'AT_RISK', 'MISSING_IN_GSTR2B'].includes(
      s
    )
  ) {
    return 'critical';
  }
  if (['MEDIUM', 'UNPAID'].includes(s)) {
    return 'warning';
  }
  return 'neutral';
}
