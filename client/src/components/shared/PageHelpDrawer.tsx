import { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, Info } from 'lucide-react';
import { cn } from '@/utils/formatters';

interface PageHelpDrawerProps {
  title: string;
  purpose: string;
  metrics: { name: string; desc: string }[];
  steps: string[];
  limitations?: string;
}

export function PageHelpDrawer({ title, purpose, metrics, steps, limitations }: PageHelpDrawerProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-lg border border-blue-100 bg-blue-50/40 text-xs text-slate-700 transition-all">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between px-4 py-2 text-left font-medium text-[#1E40AF] hover:text-blue-900 cursor-pointer"
      >
        <span className="flex items-center gap-1.5">
          <HelpCircle className="h-3.5 w-3.5" />
          <span>How this page works: <strong>{title}</strong></span>
        </span>
        <span className="flex items-center gap-1 text-[11px]">
          {expanded ? 'Hide Guide' : 'Learn More'}
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </span>
      </button>

      {expanded && (
        <div className="border-t border-blue-100 px-4 py-3 space-y-3 bg-white/60">
          <div>
            <strong className="text-[#0F172A]">Core Purpose:</strong> {purpose}
          </div>

          <div>
            <strong className="text-[#0F172A] block mb-1">Key Metrics Explained:</strong>
            <ul className="space-y-1 list-disc pl-4 text-slate-600">
              {metrics.map((m, i) => (
                <li key={i}>
                  <strong className="text-slate-800">{m.name}:</strong> {m.desc}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <strong className="text-[#0F172A] block mb-1">Recommended Workflow:</strong>
            <ol className="space-y-1 list-decimal pl-4 text-slate-600">
              {steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          </div>

          {limitations && (
            <div className="text-[11px] text-amber-800 bg-amber-50/70 p-2 rounded border border-amber-200">
              <strong>Demo & Regulatory Note:</strong> {limitations}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
