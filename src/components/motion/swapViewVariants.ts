import type { Transition, Variants } from "motion/react"
import { EASE } from "@/lib/motion"

export type SwapDirection = 1 | -1 | 0

const ENTER_TRANSITION: Transition = { duration: 0.24, ease: EASE.enter }
const EXIT_TRANSITION: Transition = { duration: 0.16, ease: EASE.exit }
const INSTANT_TRANSITION: Transition = { duration: 0 }

function enterClip(direction: SwapDirection): string {
  if (direction === 1) return "inset(0% 0% 0% 8%)"
  if (direction === -1) return "inset(0% 8% 0% 0%)"
  return "inset(0% 0% 10% 0%)"
}

function exitClip(direction: SwapDirection): string {
  if (direction === 1) return "inset(0% 8% 0% 0%)"
  if (direction === -1) return "inset(0% 0% 0% 8%)"
  return "inset(10% 0% 0% 0%)"
}

export const SWAP_VARIANTS: Variants = {
  enter: (direction: SwapDirection) => ({
    opacity: 0,
    x: direction === 0 ? 0 : direction * 24,
    y: direction === 0 ? 24 : 0,
    filter: "blur(4px)",
    clipPath: enterClip(direction),
  }),
  shown: {
    opacity: 1,
    x: 0,
    y: 0,
    filter: "blur(0px)",
    clipPath: "inset(0% 0% 0% 0%)",
    // A clip that stays would cut off everything taller than the panel.
    transitionEnd: { clipPath: "none" },
    transition: ENTER_TRANSITION,
  },
  exit: (direction: SwapDirection) => ({
    opacity: 0,
    x: direction === 0 ? 0 : -direction * 24,
    y: direction === 0 ? -24 : 0,
    filter: "blur(3px)",
    clipPath: exitClip(direction),
    transition: EXIT_TRANSITION,
  }),
}

export const SWAP_INSTANT_VARIANTS: Variants = {
  enter: { opacity: 1, x: 0, y: 0, filter: "blur(0px)" },
  shown: {
    opacity: 1,
    x: 0,
    y: 0,
    filter: "blur(0px)",
    transition: INSTANT_TRANSITION,
  },
  exit: { opacity: 0, transition: INSTANT_TRANSITION },
}
