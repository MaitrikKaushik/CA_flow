import { Info, ShieldCheck } from 'lucide-react';
import { cn } from '@/utils/formatters';

interface DisclaimerBannerProps {
  variant?: 'regulatory' | 'demo' | 'ai';
  message?: string;
  className?: string;
}

const DEFAULT_MESSAGES = {
  regulatory:
    'CAFlow provides automated bookkeeping checks, internal verification, and compliance preparation assistance only. It does not perform statutory audits, issue CA certifications, or file GST/ITR returns.',
  demo:
    'Demo Workspace: Figures shown represent seeded sample records for demonstration purposes and are not live audited business books.',
  ai:
    'Simulated AI Financial Advisor: Responses are generated from local mock summaries without Gemini API integration. Always distinguish AI interpretations from verified financial statements.',
};

export function DisclaimerBanner({
  variant = 'regulatory',
  message,
  className,
}: DisclaimerBannerProps) {
  const Icon = variant === 'regulatory' ? ShieldCheck : Info;
  const tone =
    variant === 'regulatory'
      ? 'border-slate-200 bg-slate-50 text-[#475569]'
      : variant === 'ai'
      ? 'border-blue-200 bg-blue-50/70 text-[#1E40AF]'
      : 'border-amber-200 bg-amber-50/70 text-amber-900';

  return (
    <div
      className={cn(
        'flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed',
        tone,
        className
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message ?? DEFAULT_MESSAGES[variant]}</span>
    </div>
  );
}
