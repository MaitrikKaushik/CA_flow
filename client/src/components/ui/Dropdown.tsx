import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils/formatters';

export interface DropdownOption {
  value: string;
  label: string;
  description?: string;
  badge?: string;
}

interface DropdownProps {
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  prefixLabel?: string;
  icon?: React.ReactNode;
  align?: 'left' | 'right';
  className?: string;
}

export function Dropdown({
  value,
  options,
  onChange,
  prefixLabel,
  icon,
  align = 'left',
  className,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <div ref={containerRef} className={cn('relative inline-block', className)}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-8 items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-2.5 text-xs font-medium text-[#0F172A] hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40AF]/30 cursor-pointer"
        aria-expanded={open}
      >
        {icon}
        {prefixLabel && <span className="text-[#64748B] font-normal hidden sm:inline">{prefixLabel}</span>}
        <span className="truncate max-w-[160px]">{selected?.label}</span>
        <ChevronDown className={cn('h-3.5 w-3.5 text-slate-400 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          className={cn(
            'absolute z-40 mt-1.5 min-w-[220px] rounded-lg border border-[#E2E8F0] bg-white py-1 shadow-lg',
            align === 'right' ? 'right-0' : 'left-0'
          )}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  'w-full px-3 py-2 text-left transition-colors flex items-center justify-between gap-2 cursor-pointer',
                  isSelected ? 'bg-blue-50/70 text-[#1E40AF]' : 'text-[#0F172A] hover:bg-slate-50'
                )}
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium truncate">{opt.label}</div>
                  {opt.description && (
                    <div className="text-[11px] text-[#64748B] truncate">{opt.description}</div>
                  )}
                </div>
                {opt.badge && (
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 shrink-0">
                    {opt.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
