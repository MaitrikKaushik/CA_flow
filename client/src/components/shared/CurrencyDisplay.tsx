import { cn, formatINR } from '@/utils/formatters';

interface CurrencyDisplayProps {
  paise: number;
  showDecimals?: boolean;
  compact?: boolean;
  showPlusSign?: boolean;
  colorBySign?: boolean;
  className?: string;
}

export function CurrencyDisplay({
  paise,
  showDecimals = false,
  compact = false,
  showPlusSign = false,
  colorBySign = false,
  className,
}: CurrencyDisplayProps) {
  const formatted = formatINR(paise, { showDecimals, compact, showPlusSign });

  return (
    <span
      className={cn(
        'tabular-nums font-medium',
        colorBySign && paise > 0 && 'text-[#15803D]',
        colorBySign && paise < 0 && 'text-[#DC2626]',
        className
      )}
    >
      {formatted}
    </span>
  );
}
