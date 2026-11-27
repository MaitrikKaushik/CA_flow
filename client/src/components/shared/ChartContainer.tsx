import React from 'react';
import { cn } from '@/utils/formatters';

interface ChartContainerProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  heightClass?: string;
  className?: string;
}

export function ChartContainer({
  title,
  subtitle,
  actions,
  children,
  heightClass = 'h-72',
  className,
}: ChartContainerProps) {
  return (
    <div
      className={cn(
        'rounded-lg border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col min-w-0',
        className
      )}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between mb-4">
        <div>
          <h2 className="text-sm font-semibold text-[#0F172A]">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-[#64748B]">{subtitle}</p>}
        </div>
        {actions && <div className="shrink-0">{actions}</div>}
      </div>

      <div className={cn('w-full min-w-0', heightClass)}>{children}</div>
    </div>
  );
}
