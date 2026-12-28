import { useEffect, type ReactNode } from "react"
import { animate, motion, useMotionValue, useReducedMotionConfig, useTransform } from "motion/react"
import { SPRING } from "@/lib/motion"
import { TONE_CLASSES } from "@/lib/tones"
import { cn } from "@/lib/utils"
import type { Tone } from "@/types"

export interface GrowBarProps {
  percent: number
  tone: Tone
  className?: string
  children?: ReactNode
}

function resolveClipRadius(className?: string): string {
  if (!className) return "9999px"
  if (/\brounded-none\b/.test(className)) return "0px"
  if (/\brounded-sm\b/.test(className)) return "var(--radius-sm)"
  if (/\brounded-md\b/.test(className)) return "var(--radius-md)"
  if (/\brounded-lg\b/.test(className)) return "var(--radius-lg)"
  if (/\brounded-xl\b/.test(className)) return "var(--radius-xl)"
  return "9999px"
}

export function GrowBar({ percent, tone, className, children }: GrowBarProps) {
  const reduced = Boolean(useReducedMotionConfig())
  const clamped = Number.isFinite(percent) ? Math.max(0, Math.min(100, percent)) : 0
  const progress = useMotionValue(reduced ? clamped : 0)
  const clipRadius = resolveClipRadius(className)

  const clipPath = useTransform(
    progress,
    (value) => `inset(0% ${(100 - value).toFixed(2)}% 0% 0% round ${clipRadius})`,
  )

  useEffect(() => {
    if (reduced) {
      progress.jump(clamped)
      return
    }
    const controls = animate(progress, clamped, SPRING.grow)
    return () => controls.stop()
  }, [clamped, progress, reduced])

  return (
    <motion.div
      aria-hidden={children == null ? true : undefined}
      style={{ clipPath }}
      className={cn("h-full w-full rounded-full", TONE_CLASSES[tone].solid, className)}
    >
      {children}
    </motion.div>
  )
}
