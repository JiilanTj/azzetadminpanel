import * as React from 'react'
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import { DotFilledIcon } from '@radix-ui/react-icons'
import { cn } from '@/lib/utils'

const RadioGroup = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>
>(({ className, ...props }, ref) => (
  <RadioGroupPrimitive.Root
    ref={ref}
    className={cn('grid gap-2', className)}
    {...props}
  />
))
RadioGroup.displayName = RadioGroupPrimitive.Root.displayName

const RadioGroupItem = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item> & {
    label?: string
    hint?: string
  }
>(({ className, label, hint, id, ...props }, ref) => {
  const radioId = id ?? React.useId()
  return (
    <div className="flex items-start gap-3">
      <RadioGroupPrimitive.Item
        ref={ref}
        id={radioId}
        className={cn(
          'aspect-square h-4 w-4 mt-0.5 rounded-full border border-(--gray-7) text-(--blue-9)',
          'transition-all duration-200 cursor-pointer',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--blue-9) focus-visible:ring-offset-2',
          'disabled:cursor-not-allowed disabled:opacity-40',
          'data-[state=checked]:border-(--blue-9)',
          className
        )}
        {...props}
      >
        <RadioGroupPrimitive.Indicator className="flex items-center justify-center">
          <DotFilledIcon className="h-4 w-4 fill-(--blue-9) text-(--blue-9)" />
        </RadioGroupPrimitive.Indicator>
      </RadioGroupPrimitive.Item>
      {(label || hint) && (
        <div className="flex flex-col gap-0.5">
          {label && (
            <label htmlFor={radioId} className="text-sm font-medium text-(--gray-12) cursor-pointer">
              {label}
            </label>
          )}
          {hint && <p className="text-xs text-(--gray-10)">{hint}</p>}
        </div>
      )}
    </div>
  )
})
RadioGroupItem.displayName = RadioGroupPrimitive.Item.displayName

export { RadioGroup, RadioGroupItem }
