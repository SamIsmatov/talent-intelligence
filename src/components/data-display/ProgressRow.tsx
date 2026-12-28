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
  /** thin line, thick bar, or a bar that grows with the free height of its flex column */
  size?: "thin" | "thick" | "fill"
}

const BAR_CLASS = {
  thin: "h-2 rounded-full",
  thick: "h-6 rounded-md",
  fill: "h-full max-h-10 rounded-md",
}

export function ProgressRow({ label, hint, value, display, tone = "info", size = "thin" }: ProgressRowProps) {
  const surface = useSurface()
  const clamped = value == null ? 0 : Math.max(0, Math.min(100, value))

  return (
    <div className={cn("flex items-center gap-3", size === "fill" && "max-h-16 min-h-7 flex-1")}>
      <div className="flex w-1/2 max-w-48 shrink-0 flex-wrap items-baseline gap-x-1.5 text-sm">
        <span className="text-foreground">{label}</span>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      <div className="flex min-w-0 flex-1 items-center self-stretch">
        <div
          role="progressbar"
          aria-label={typeof label === "string" ? label : undefined}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={value == null ? undefined : Math.round(clamped)}
          className={cn(
            "relative w-full overflow-hidden",
            BAR_CLASS[size],
            surface === "muted" ? "bg-field" : "bg-muted",
          )}
        >
          <div className="absolute inset-0">
            <GrowBar percent={clamped} tone={tone} className={size === "thin" ? undefined : "rounded-md"} />
          </div>
        </div>
      </div>
      <div
        className={cn(
          "shrink-0 text-right text-sm font-semibold text-heading tabular-nums",
          size === "thin" ? "w-14" : "w-10",
        )}
      >
        {display ?? (value == null ? <NotAvailable /> : Math.round(value))}
      </div>
    </div>
  )
}
