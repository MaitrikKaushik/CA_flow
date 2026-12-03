import { cn } from '@/utils/formatters';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  variant?: 'underline' | 'pill';
  className?: string;
}

export function Tabs({
  tabs,
  activeTab,
  onChange,
  variant = 'pill',
  className,
}: TabsProps) {
  if (variant === 'underline') {
    return (
      <div className={cn('flex items-center gap-6 border-b border-[#E2E8F0] overflow-x-auto overflow-y-hidden', className)}>
        {tabs.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={cn(
                'relative py-2.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer flex items-center gap-2',
                active
                  ? 'text-[#17324F] border-b-2 border-[#17324F] -mb-px'
                  : 'text-[#64748B] hover:text-[#17324F]'
              )}
            >
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[11px] font-medium tabular-nums',
                    active ? 'bg-[#DCE8F2] text-[#17324F]' : 'bg-slate-100 text-slate-600'
                  )}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-md border border-[#E2E8F0] bg-slate-100/70 p-0.5 gap-0.5 overflow-x-auto overflow-y-hidden max-w-full',
        className
      )}
    >
      {tabs.map((tab) => {
        const active = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              'rounded-[5px] px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5',
              active
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#64748B] hover:text-[#0F172A]'
            )}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.2 text-[10px] tabular-nums',
                  active ? 'bg-slate-100 text-[#0F172A]' : 'text-slate-500'
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
