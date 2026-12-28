import { useContext, useEffect, useState, type ReactNode } from "react"
import { motion, useReducedMotionConfig } from "motion/react"
import { UNSAFE_LocationContext } from "react-router-dom"
import { EASE, staggerDelay } from "@/lib/motion"
import { claimRevealOrder, isPageRevealed, RevealContext, schedulePageRevealed } from "./RevealContext"

export interface RevealProps {
  index?: number
  children: ReactNode
  className?: string
}

const REVEAL_INITIAL = {
  opacity: 0,
  y: 12,
  scale: 0.985,
  clipPath: "inset(0% 0% 16% 0%)",
}

const REVEAL_VISIBLE = {
  opacity: 1,
  y: 0,
  scale: 1,
  clipPath: "inset(0% 0% 0% 0%)",
  // A clip that stays would cut off content taller than its place.
  transitionEnd: { clipPath: "none" },
}

export function Reveal({ index, children, className }: RevealProps) {
  const insideReveal = useContext(RevealContext)
  const locationContext = useContext(UNSAFE_LocationContext)
  const reduced = Boolean(useReducedMotionConfig())
  const pageKey = locationContext?.location.pathname ?? "__default__"

  const [state] = useState(() => {
    if (insideReveal || reduced || isPageRevealed(pageKey)) {
      return { active: false, order: 0 }
    }
    return { active: true, order: index ?? claimRevealOrder(pageKey) }
  })

  useEffect(() => {
    if (!state.active) return
    return schedulePageRevealed(pageKey)
  }, [pageKey, state.active])

  if (!state.active || insideReveal || reduced) {
    return (
      <RevealContext value={true}>
        <div className={className}>{children}</div>
      </RevealContext>
    )
  }

  const order = index ?? state.order

  return (
    <RevealContext value={true}>
      <motion.div
        initial={REVEAL_INITIAL}
        animate={REVEAL_VISIBLE}
        transition={{ duration: 0.26, ease: EASE.enter, delay: staggerDelay(order, 12) }}
        className={className}
      >
        {children}
      </motion.div>
    </RevealContext>
  )
}
