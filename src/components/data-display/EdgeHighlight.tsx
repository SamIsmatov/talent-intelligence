import { motion, type MotionValue } from "motion/react"
import { cn } from "@/lib/utils"

export interface EdgeHighlightProps {
  ready: boolean
  clipPath: MotionValue<string>
  scrollSize?: { width: number; height: number }
}

export function EdgeHighlight({ ready, clipPath, scrollSize }: EdgeHighlightProps) {
  if (!ready) return null

  const hasSize = Boolean(scrollSize && scrollSize.width > 0)
  const sizeStyle =
    hasSize && scrollSize ? { width: scrollSize.width, height: scrollSize.height, clipPath } : { clipPath }

  return (
    <motion.span
      aria-hidden="true"
      style={sizeStyle}
      className={cn("pointer-events-none absolute z-0 bg-card", hasSize ? "top-0 left-0" : "inset-0")}
    />
  )
}
