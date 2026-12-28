import { useEffect, useLayoutEffect, useRef } from "react"
import { ArrowUp, ArrowUpDown } from "lucide-react"
import { animate, motion, useMotionValue, useReducedMotionConfig } from "motion/react"
import { SPRING } from "@/lib/motion"

export interface SortArrowProps {
  direction: "asc" | "desc" | null
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect

export function SortArrow({ direction }: SortArrowProps) {
  const reduced = Boolean(useReducedMotionConfig())
  const active = direction !== null
  const angle = direction === "desc" ? 180 : 0
  const rotate = useMotionValue(angle)
  const wasActiveRef = useRef(active)

  useIsomorphicLayoutEffect(() => {
    if (active) {
      if (wasActiveRef.current && !reduced) {
        const controls = animate(rotate, angle, SPRING.snappy)
        wasActiveRef.current = true
        return () => controls.stop()
      }
      rotate.jump(angle)
    }
    wasActiveRef.current = active
  }, [active, angle, reduced, rotate])

  if (!active) {
    return (
      <ArrowUpDown
        aria-hidden="true"
        className="size-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
      />
    )
  }

  return (
    <motion.span
      aria-hidden="true"
      style={{ rotate }}
      initial={reduced ? false : { opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={reduced ? { duration: 0 } : SPRING.snappy}
      className="inline-flex size-3 shrink-0 items-center justify-center"
    >
      <ArrowUp className="size-3" />
    </motion.span>
  )
}
