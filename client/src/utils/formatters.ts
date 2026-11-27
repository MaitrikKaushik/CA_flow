const inrFullFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const inrPreciseFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(
  paise: number,
  options: { showDecimals?: boolean; compact?: boolean; showPlusSign?: boolean } = {}
): string {
  const { showDecimals = false, compact = false, showPlusSign = false } = options;
  const rupees = paise / 100;
  const absRupees = Math.abs(rupees);
  const sign = rupees < 0 ? '-' : showPlusSign && rupees > 0 ? '+' : '';

  if (compact) {
    if (absRupees >= 10_000_000) {
      return `${sign}₹${(absRupees / 10_000_000).toFixed(2)}Cr`;
    }
    if (absRupees >= 100_000) {
      return `${sign}₹${(absRupees / 100_000).toFixed(2)}L`;
    }
    if (absRupees >= 1_000) {
      return `${sign}₹${(absRupees / 1_000).toFixed(1)}k`;
    }
  }

  const formatted = showDecimals
    ? inrPreciseFormatter.format(absRupees)
    : inrFullFormatter.format(Math.round(absRupees));

  return `${sign}${formatted}`;
}

export function formatChartTickINR(rupees: number): string {
  const abs = Math.abs(rupees);
  const sign = rupees < 0 ? '-' : '';
  if (abs >= 100_000) {
    return `${sign}₹${(abs / 100_000).toFixed(1)}L`;
  }
  if (abs >= 1_000) {
    return `${sign}₹${Math.round(abs / 1_000)}k`;
  }
  return `${sign}₹${abs}`;
}

export function formatDateIN(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTimeIN(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
