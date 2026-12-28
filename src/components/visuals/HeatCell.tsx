import { useEffect, useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { formatNumber } from "@/lib/format"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface HeatCellProps {
  value: number | null
  waveDelay?: number
  animateWave?: boolean
  isHovered?: boolean
  onHoverStart?: () => void
  onHoverEnd?: () => void
}

/** Single heatmap score cell: hatched n/a, soft danger under 50, blue mix 50-100. */
export function HeatCell({
  value,
  waveDelay = 0,
  animateWave = false,
  isHovered = false,
  onHoverStart,
  onHoverEnd,
}: HeatCellProps) {
  const reduced = Boolean(useReducedMotion())
  const [waveOnMount] = useState(() => Boolean(animateWave && !reduced))
  const [settled, setSettled] = useState(!waveOnMount)

  useEffect(() => {
    if (!waveOnMount || settled) return
    const timer = window.setTimeout(() => setSettled(true), Math.round((waveDelay + 0.25) * 1000))
    return () => window.clearTimeout(timer)
  }, [waveOnMount, settled, waveDelay])

  function handlePointerEnter() {
    if (!settled) setSettled(true)
    onHoverStart?.()
  }

  const transition = reduced
    ? { duration: 0 }
    : isHovered || settled
      ? SPRING.snappy
      : { ...SPRING.snappy, delay: waveDelay }

  const shown = value == null ? null : Math.round(value)
  const mix = value == null ? null : (12 + ((Math.min(100, Math.max(50, value)) - 50) / 50) * 75).toFixed(1)

  const cellClass =
    value == null
      ? "bg-hatch font-medium text-muted-foreground"
      : shown != null && shown < 50
        ? "bg-danger-soft font-semibold text-danger-text tabular-nums"
        : cn(
            "font-semibold tabular-nums",
            shown != null && shown >= 90 ? "text-heat-contrast" : "text-heading",
          )

  return (
    <motion.div
      onPointerEnter={handlePointerEnter}
      onPointerLeave={onHoverEnd}
      initial={waveOnMount ? { opacity: 0, scale: 0.72 } : false}
      animate={{ opacity: 1, scale: isHovered && !reduced ? 1.12 : 1 }}
      transition={transition}
      className={cn(
        "grid aspect-square max-h-16 w-full place-items-center rounded-md text-sm",
        cellClass,
        isHovered && "relative z-10 shadow-sm",
      )}
      style={
        mix != null && shown != null && shown >= 50
          ? { backgroundColor: `color-mix(in srgb, var(--heat) ${mix}%, var(--card))` }
          : undefined
      }
    >
      {value == null ? <NotAvailable /> : formatNumber(value)}
    </motion.div>
  )
}
