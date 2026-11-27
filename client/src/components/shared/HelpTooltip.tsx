import React, { useState, useRef } from 'react';
import { HelpCircle, Info, X } from 'lucide-react';
import { cn } from '@/utils/formatters';

interface HelpTooltipProps {
  term: string;
  definition: string;
  formula?: string;
  className?: string;
}

export function HelpTooltip({ term, definition, formula, className }: HelpTooltipProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div className={cn('relative inline-flex items-center align-middle', className)} ref={ref}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        className="text-slate-400 hover:text-[#1E40AF] p-0.5 rounded cursor-pointer transition-colors"
        aria-label={`Help: ${term}`}
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </button>

      {open && (
        <div
          role="tooltip"
          className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-1.5 w-64 rounded-md border border-[#E2E8F0] bg-[#0F172A] p-2.5 text-xs text-slate-100 shadow-xl pointer-events-none"
        >
          <div className="font-semibold text-white mb-1 flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 text-blue-400" />
            <span>{term}</span>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-300">{definition}</p>
          {formula && (
            <div className="mt-2 pt-1.5 border-t border-slate-700 font-mono text-[10px] text-emerald-300">
              Formula: {formula}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
