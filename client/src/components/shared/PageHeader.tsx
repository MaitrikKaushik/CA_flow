import React from 'react';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { cn } from '@/utils/formatters';

interface PageHeaderProps {
  title: string;
  description?: string;
  badge?: string;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  badge,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-[#E2E8F0]',
        className
      )}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-semibold tracking-tight text-[#0F172A]">{title}</h1>
          {badge && <StatusBadge label={badge} tone="brand" />}
        </div>
        {description && <p className="mt-1 text-sm text-[#64748B]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}
