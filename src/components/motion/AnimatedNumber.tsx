import { useState } from "react"
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { SPRING } from "@/lib/motion"
import { splitNumberParts } from "./animatedNumberParts"
import { RollingDigit } from "./RollingDigit"

export interface AnimatedNumberProps {
  value: number | null
  digits?: number
  suffix?: string
}

const COLUMN_MASK =
  "linear-gradient(to bottom, transparent, var(--foreground) 0.24em, var(--foreground) calc(100% - 0.24em), transparent)"

export function AnimatedNumber({ value, digits = 0, suffix = "" }: AnimatedNumberProps) {
  const reduced = Boolean(useReducedMotionConfig())
  const [roll, setRoll] = useState<{ value: number | null; direction: 1 | -1 }>({
    value,
    direction: 1,
  })

  if (value !== roll.value) {
    const nextDirection: 1 | -1 = value != null && roll.value != null && value < roll.value ? -1 : 1
    setRoll({ value, direction: nextDirection })
  }

  if (value == null || !Number.isFinite(value)) {
    return <NotAvailable />
  }

  const parts = splitNumberParts(value, digits)
  const text = `${value.toFixed(digits)}${suffix}`
  const columnTransition = reduced ? { duration: 0 } : SPRING.morph

  return (
    <span className="relative inline-flex items-baseline tabular-nums">
      <span className="absolute inset-0 select-text whitespace-nowrap text-transparent">{text}</span>
      <span aria-hidden="true" className="inline-flex select-none items-baseline whitespace-nowrap">
        <AnimatePresence initial={false}>
          {parts.map((part) =>
            part.kind === "digit" ? (
              <motion.span
                key={part.key}
                initial={reduced ? false : { width: 0, opacity: 0 }}
                animate={{ width: "auto", opacity: 1 }}
                exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { width: 0, opacity: 0 }}
                transition={columnTransition}
                className="relative inline-block overflow-hidden"
                style={{
                  marginBlock: "-0.16em",
                  paddingBlock: "0.16em",
                  maskImage: COLUMN_MASK,
                  WebkitMaskImage: COLUMN_MASK,
                }}
              >
                <RollingDigit digit={part.digit} direction={roll.direction} reduced={reduced} />
              </motion.span>
            ) : (
              <motion.span
                key={part.key}
                initial={reduced ? false : { width: 0, opacity: 0 }}
                animate={{ width: "auto", opacity: 1 }}
                exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { width: 0, opacity: 0 }}
                transition={columnTransition}
                className="inline-block overflow-x-clip"
              >
                {part.text}
              </motion.span>
            ),
          )}
        </AnimatePresence>
        {suffix && <span className="inline-block">{suffix}</span>}
      </span>
    </span>
  )
}
