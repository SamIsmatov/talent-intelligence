import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface FilterFieldProps {
  label: string
  htmlFor?: string
  labelId?: string
  onReset?: () => void
  children: ReactNode
  className?: string
}

export function FilterField({ label, htmlFor, labelId, onReset, children, className }: FilterFieldProps) {
  const labelClassName = "text-sm font-medium leading-none text-foreground"

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center justify-between gap-2">
        {htmlFor ? (
          <label id={labelId} htmlFor={htmlFor} className={labelClassName}>
            {label}
          </label>
        ) : (
          <span id={labelId} className={labelClassName}>
            {label}
          </span>
        )}
        {onReset && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={onReset}
            aria-label={`Reset ${label}`}
            className="h-5 px-1.5 text-xs text-info-text"
          >
            Reset
          </Button>
        )}
      </div>
      {children}
    </div>
  )
}
