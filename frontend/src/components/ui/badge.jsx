import React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-tight transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-accent-bg text-on-accent',
        secondary: 'border-border bg-muted text-primary',
        outline: 'border-border text-secondary bg-transparent',
        amber: 'border-[#d49b28]/40 bg-[#d49b28]/15 text-[#7a5209] dark:text-[#f0c76e]',
        success: 'border-success/30 bg-success-muted text-status-success',
        warning: 'border-warning/40 bg-warning-muted text-status-warning',
        destructive: 'border-error/30 bg-error-muted text-status-error',
        info: 'border-info/30 bg-info-muted text-status-info',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
