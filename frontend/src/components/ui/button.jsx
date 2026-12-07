import React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] cursor-pointer select-none',
  {
    variants: {
      variant: {
        default: 'bg-accent-bg text-on-accent shadow-sm hover:brightness-110',
        amber: 'bg-[#d49b28] text-[#1c130a] font-semibold shadow-sm hover:bg-[#c68b17]',
        outline: 'border border-border bg-surface text-primary hover:bg-muted',
        secondary: 'bg-muted text-primary hover:bg-card',
        ghost: 'text-primary hover:bg-muted/70',
        destructive: 'bg-error text-on-error hover:brightness-95',
        whatsapp: 'bg-[#1f7a44] text-white font-semibold shadow-sm hover:bg-[#196337]',
      },
      size: {
        sm: 'h-9 px-3 text-xs rounded-md',
        md: 'h-10 px-4 py-2 text-sm',
        lg: 'h-12 px-6 text-base rounded-lg',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button';
  return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
});
Button.displayName = 'Button';

export { Button, buttonVariants };
