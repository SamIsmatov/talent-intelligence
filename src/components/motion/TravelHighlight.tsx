import { motion, useReducedMotionConfig } from "motion/react"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface TravelHighlightProps {
  id: string
  className?: string
}

export function TravelHighlight({ id, className }: TravelHighlightProps) {
  const reduced = Boolean(useReducedMotionConfig())

  return (
    <motion.span
      layoutId={id}
      aria-hidden="true"
      transition={reduced ? { duration: 0 } : SPRING.morph}
      className={cn("pointer-events-none absolute inset-0 rounded-md bg-card", className)}
    />
  )
}
