import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        solid: 'bg-(--blue-9) text-(--blue-contrast) border-transparent',
        soft: 'bg-(--blue-a3) text-(--blue-11) border-transparent',
        outline: 'border-(--blue-7) text-(--blue-11) bg-transparent',
        surface: 'bg-(--blue-surface) border-(--blue-a6) text-(--blue-11)',
        gray: 'bg-(--gray-a3) text-(--gray-11) border-transparent',
        success: 'bg-green-100 text-green-700 border-transparent dark:bg-green-900/30 dark:text-green-400',
        warning: 'bg-amber-100 text-amber-700 border-transparent dark:bg-amber-900/30 dark:text-amber-400',
        error: 'bg-red-100 text-red-700 border-transparent dark:bg-red-900/30 dark:text-red-400',
      },
    },
    defaultVariants: {
      variant: 'solid',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
  VariantProps<typeof badgeVariants> { }

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
