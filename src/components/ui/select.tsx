import * as React from 'react'
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface SelectOption<T extends string = string> {
  value: T
  label: string
  description?: string
  disabled?: boolean
  dotClassName?: string
}

export interface SelectProps<T extends string = string> {
  value: T
  onValueChange: (value: T) => void
  options: SelectOption<T>[]
  placeholder?: string
  'aria-label'?: string
  disabled?: boolean
  size?: 'default' | 'sm' | 'xs'
  align?: 'start' | 'center' | 'end'
  sideOffset?: number
  className?: string
  contentClassName?: string
  valueClassName?: string
}

const sizeClasses: Record<NonNullable<SelectProps['size']>, string> = {
  default: 'h-9 px-3 rounded-xl text-xs gap-2.5 min-w-[140px]',
  sm: 'h-8 px-2.5 rounded-lg text-xs gap-2 min-w-[120px]',
  xs: 'h-6 px-2 rounded-md text-[11px] gap-1.5'
}

export function Select<T extends string = string>({
  value,
  onValueChange,
  options,
  placeholder = 'Select…',
  'aria-label': ariaLabel,
  disabled,
  size = 'default',
  align = 'end',
  sideOffset = 6,
  className,
  contentClassName,
  valueClassName
}: SelectProps<T>): React.ReactElement {
  const selected = options.find((opt) => opt.value === value)

  return (
    <DropdownMenuPrimitive.Root>
      <DropdownMenuPrimitive.Trigger asChild disabled={disabled}>
        <button
          type="button"
          aria-label={ariaLabel}
          className={cn(
            'group inline-flex items-center justify-between shrink-0 max-w-full',
            'border border-border/90 bg-background/80 text-foreground font-medium shadow-sm',
            'transition-all duration-150 outline-none select-none cursor-pointer',
            'hover:bg-muted/50 hover:border-foreground/20',
            'data-[state=open]:bg-background data-[state=open]:border-primary/50 data-[state=open]:ring-2 data-[state=open]:ring-primary/15',
            'focus-visible:border-primary/50 focus-visible:ring-2 focus-visible:ring-primary/15',
            'disabled:opacity-50 disabled:pointer-events-none',
            sizeClasses[size],
            className
          )}
        >
          <span className={cn('flex items-center gap-2 min-w-0 truncate', valueClassName)}>
            {selected?.dotClassName && (
              <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', selected.dotClassName)} />
            )}
            <span className="truncate">{selected ? selected.label : placeholder}</span>
          </span>
          <ChevronDown
            className={cn(
              'shrink-0 text-muted-foreground transition-transform duration-200',
              'group-data-[state=open]:rotate-180 group-data-[state=open]:text-foreground group-hover:text-foreground/80',
              size === 'xs' ? 'w-3 h-3' : 'w-3.5 h-3.5'
            )}
          />
        </button>
      </DropdownMenuPrimitive.Trigger>

      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
          align={align}
          sideOffset={sideOffset}
          collisionPadding={12}
          className={cn(
            'z-[60] min-w-[max(var(--radix-dropdown-menu-trigger-width),10rem)] max-h-64 overflow-y-auto overflow-x-hidden scrollbar-sm',
            'rounded-xl border border-border/90 bg-popover/95 p-1.5 text-popover-foreground shadow-2xl backdrop-blur-xl',
            'data-[state=open]:animate-in data-[state=closed]:animate-out',
            'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
            'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
            'data-[side=bottom]:slide-in-from-top-1.5 data-[side=top]:slide-in-from-bottom-1.5',
            contentClassName
          )}
        >
          <DropdownMenuPrimitive.RadioGroup
            value={value}
            onValueChange={(next) => onValueChange(next as T)}
          >
            {options.map((opt) => {
              const isSelected = opt.value === value
              return (
                <DropdownMenuPrimitive.RadioItem
                  key={opt.value}
                  value={opt.value}
                  disabled={opt.disabled}
                  className={cn(
                    'relative flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-xs outline-none select-none cursor-pointer transition-colors',
                    'focus:bg-accent focus:text-accent-foreground',
                    'data-[disabled]:pointer-events-none data-[disabled]:opacity-40',
                    isSelected ? 'bg-primary/10 text-primary font-medium focus:bg-primary/15 focus:text-primary' : 'text-popover-foreground'
                  )}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {opt.dotClassName && (
                      <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', opt.dotClassName)} />
                    )}
                    <span className="min-w-0">
                      <span className="block truncate">{opt.label}</span>
                      {opt.description && (
                        <span className="block text-[10.5px] font-normal text-muted-foreground truncate">
                          {opt.description}
                        </span>
                      )}
                    </span>
                  </span>
                  <Check
                    className={cn(
                      'w-3.5 h-3.5 shrink-0 transition-opacity',
                      isSelected ? 'opacity-100 text-primary' : 'opacity-0'
                    )}
                  />
                </DropdownMenuPrimitive.RadioItem>
              )
            })}
          </DropdownMenuPrimitive.RadioGroup>
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Root>
  )
}
