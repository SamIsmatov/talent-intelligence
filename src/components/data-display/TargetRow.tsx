import { motion, useReducedMotionConfig } from "motion/react"
import { GrowBar } from "@/components/motion/GrowBar"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { useSurface } from "./surface"

export interface TargetRowProps {
  label: string
  value: number | null
  target: number
  max?: number
  display: string
  met: boolean
}

export function TargetRow({ label, value, target, max = 100, display, met }: TargetRowProps) {
  const surface = useSurface()
  const reduced = Boolean(useReducedMotionConfig())
  const safeMax = max > 0 ? max : 100
  const fillPct = value == null ? 0 : Math.max(0, Math.min(100, (value / safeMax) * 100))
  const targetPct = Math.max(0, Math.min(100, (target / safeMax) * 100))

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="text-foreground">{label}</span>
        <span
          className={cn(
            "shrink-0 text-right font-medium tabular-nums",
            value == null ? "text-muted-foreground" : "text-heading",
          )}
        >
          {display}
        </span>
      </div>
      <div className="relative flex items-center">
        <div
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={safeMax}
          aria-valuenow={value == null ? undefined : Math.round(Math.max(0, Math.min(safeMax, value)))}
          className={cn(
            "relative h-2 w-full overflow-hidden rounded-full",
            surface === "muted" ? "bg-field" : "bg-muted",
          )}
        >
          <GrowBar percent={fillPct} tone={met ? "success" : "info"} />
        </div>
        <span
          aria-hidden="true"
          style={{ left: `${targetPct}%`, transform: `translate(-${targetPct}%, -50%)` }}
          className="pointer-events-none absolute top-1/2 h-3.5 w-0.5"
        >
          <motion.span
            initial={reduced ? false : { opacity: 0, y: -6, scaleY: 0.3 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            transition={reduced ? { duration: 0 } : { ...SPRING.snappy, delay: 0.35 }}
            className="block size-full rounded-full bg-heading"
          />
        </span>
      </div>
    </div>
  )
}
