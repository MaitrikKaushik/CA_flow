import React from 'react';
import { cn } from '@/utils/formatters';

type ButtonVariant = 'primary' | 'secondary' | 'teal' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-[#17324F] text-white border border-[#17324F] hover:bg-[#12283E] focus-visible:ring-2 focus-visible:ring-[#17324F]/40 shadow-xs',
  teal:
    'bg-[#178F86] text-white border border-[#178F86] hover:bg-[#12746C] focus-visible:ring-2 focus-visible:ring-[#178F86]/40 shadow-xs',
  secondary:
    'bg-white text-[#17324F] border border-[#E2E8F0] hover:bg-[#F4F7FA] hover:border-slate-300 focus-visible:ring-2 focus-visible:ring-[#17324F]/25 shadow-xs',
  ghost:
    'bg-transparent text-[#64748B] border border-transparent hover:bg-slate-100 hover:text-[#17324F] focus-visible:ring-2 focus-visible:ring-[#17324F]/25',
  danger:
    'bg-[#DC2626] text-white border border-[#DC2626] hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-500/40 shadow-xs',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-9 px-3.5 text-sm gap-2',
  lg: 'h-10 px-4 text-sm gap-2',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  leftIcon,
  rightIcon,
  className,
  disabled,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center rounded-md font-medium transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...rest}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </button>
  );
}
