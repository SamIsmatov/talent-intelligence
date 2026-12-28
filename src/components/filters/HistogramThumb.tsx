import type { KeyboardEvent } from "react"
import { motion, useTransform, type MotionValue } from "motion/react"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface HistogramThumbProps {
  index: number
  shown: MotionValue<number>
  value: number
  low: number
  high: number
  label: string
  active: boolean
  lifted: boolean
  disabled?: boolean
  reduced: boolean
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void
}

export function HistogramThumb({
  index,
  shown,
  value,
  low,
  high,
  label,
  active,
  lifted,
  disabled,
  reduced,
  onKeyDown,
}: HistogramThumbProps) {
  const x = useTransform(shown, (current) => `${current - 100}%`)

  return (
    <motion.div className="absolute inset-0" style={{ x, zIndex: active ? 2 : 1 }}>
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={lifted ? { opacity: 1, scaleY: 1 } : { opacity: 0, scaleY: 0.6 }}
        transition={reduced ? { duration: 0 } : SPRING.snappy}
        className="pointer-events-none absolute right-0 bottom-1/2 h-16 w-px origin-bottom translate-x-1/2 bg-foreground/30"
      />
      <motion.div
        role="slider"
        data-thumb=""
        data-index={index}
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={low}
        aria-valuemax={high}
        aria-valuenow={value}
        aria-valuetext={String(value)}
        aria-orientation="horizontal"
        aria-disabled={disabled || undefined}
        initial={false}
        animate={{ scale: lifted && !reduced ? 0.94 : 1 }}
        transition={reduced ? { duration: 0 } : SPRING.snappy}
        onKeyDown={onKeyDown}
        className={cn(
          "pointer-events-auto absolute top-1/2 right-0 size-4 translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full bg-primary shadow-sm outline-none after:absolute after:-inset-2 hover:ring-3 hover:ring-ring/40 focus-visible:ring-3 focus-visible:ring-ring/50",
          lifted && "cursor-grabbing ring-3 ring-ring/50",
          disabled && "cursor-not-allowed",
        )}
      />
    </motion.div>
  )
}
