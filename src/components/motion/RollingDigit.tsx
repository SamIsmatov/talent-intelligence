import { useEffect, useRef } from "react"
import { animate, useMotionValue } from "motion/react"
import { SPRING } from "@/lib/motion"
import { DIGITS } from "./animatedNumberParts"
import { DigitGlyph } from "./DigitGlyph"

export interface RollingDigitProps {
  digit: number
  direction: 1 | -1
  reduced: boolean
}

export function RollingDigit({ digit, direction, reduced }: RollingDigitProps) {
  const position = useMotionValue(digit)
  const wheelRef = useRef({ digit, target: digit })

  useEffect(() => {
    const state = wheelRef.current
    if (state.digit === digit) {
      if (reduced && (position.isAnimating() || position.get() !== state.target)) {
        position.jump(state.target)
      }
      return
    }

    const step = direction < 0 ? -((state.digit - digit + 10) % 10) : (digit - state.digit + 10) % 10
    state.target += step
    state.digit = digit

    if (reduced) {
      position.jump(state.target)
      return
    }

    const controls = animate(position, state.target, SPRING.grow)
    return () => controls.stop()
  }, [digit, direction, position, reduced])

  return (
    <>
      <span className="opacity-0">{digit}</span>
      {DIGITS.map((item) => (
        <DigitGlyph key={item} position={position} digit={item} />
      ))}
    </>
  )
}
