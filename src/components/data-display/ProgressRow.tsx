import type { ReactNode } from "react"
import { GrowBar } from "@/components/motion/GrowBar"
import { cn } from "@/lib/utils"
import type { Tone } from "@/types"
import { NotAvailable } from "./NotAvailable"
import { useSurface } from "./surface"

export interface ProgressRowProps {
  label: ReactNode
  hint?: string
  value: number | null
  display?: ReactNode
  tone?: Tone
}

export function ProgressRow({ label, hint, value, display, tone = "info" }: ProgressRowProps) {
  const surface = useSurface()
  const clamped = value == null ? 0 : Math.max(0, Math.min(100, value))

  return (
    <div className="flex items-center gap-3">
      <div className="flex w-1/2 max-w-44 shrink-0 flex-wrap items-baseline gap-x-1.5 text-sm">
        <span className="text-foreground">{label}</span>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      <div className="min-w-0 flex-1">
        <div
          role="progressbar"
          aria-label={typeof label === "string" ? label : undefined}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={value == null ? undefined : Math.round(clamped)}
          className={cn(
            "relative h-2 w-full overflow-hidden rounded-full",
            surface === "muted" ? "bg-field" : "bg-muted",
          )}
        >
          <GrowBar percent={clamped} tone={tone} />
        </div>
      </div>
      <div className="w-14 shrink-0 text-right text-sm font-medium text-heading tabular-nums">
        {display ?? (value == null ? <NotAvailable /> : Math.round(value))}
      </div>
    </div>
  )
}
