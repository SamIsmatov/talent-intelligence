import { motion, useReducedMotion } from "motion/react"
import type { levelProgress } from "@/domain/scoring"
import { EASE, SPRING } from "@/lib/motion"
import { TONE_CLASSES } from "@/lib/tones"
import { cn } from "@/lib/utils"
import { useTimedReveal } from "./staggerReady"

export interface LevelStepperProps {
  steps: ReturnType<typeof levelProgress>
  direction?: "auto" | "vertical"
}

type LevelStep = ReturnType<typeof levelProgress>[number]

function renderLevelStep(step: LevelStep, filled: boolean, vertical: boolean, reduced: boolean) {
  const activeTone = step.tone !== "neutral"

  return (
    <div
      key={step.level}
      className={cn(
        "relative flex min-h-9 overflow-hidden rounded-lg",
        TONE_CLASSES.neutral.soft,
        vertical
          ? "flex-1 items-center justify-between gap-3 px-3 py-2"
          : "flex-col items-center justify-center px-2.5 py-2 text-center",
      )}
    >
      {activeTone && (
        <motion.div
          aria-hidden="true"
          className={cn("pointer-events-none absolute inset-0", TONE_CLASSES[step.tone].soft)}
          style={{ transformOrigin: "left" }}
          initial={reduced ? false : { scaleX: 0 }}
          animate={{ scaleX: filled ? 1 : 0 }}
          transition={reduced ? { duration: 0 } : { duration: 0.25, ease: EASE.enter }}
        />
      )}
      <span
        className={cn(
          "relative z-10 text-sm font-semibold transition-colors duration-200",
          activeTone && filled ? TONE_CLASSES[step.tone].text : "text-neutral-text",
        )}
      >
        {step.level}
        {step.optional ? " (optional)" : ""}
      </span>
      {vertical ? (
        <span
          className={cn(
            "relative z-10 flex shrink-0 items-center gap-1.5 text-xs font-medium transition-colors duration-200",
            activeTone && filled ? TONE_CLASSES[step.tone].text : "text-neutral-text",
          )}
        >
          <motion.span
            aria-hidden="true"
            className={cn("size-1.5 shrink-0 rounded-full", TONE_CLASSES[step.tone].solid)}
            initial={reduced ? false : { scale: activeTone ? 0.4 : 1 }}
            animate={{ scale: !activeTone || filled ? 1 : 0.4 }}
            transition={reduced ? { duration: 0 } : SPRING.snappy}
          />
          <span>{step.label}</span>
        </span>
      ) : (
        <span
          className={cn(
            "relative z-10 text-xs leading-tight transition-colors duration-200",
            activeTone && filled ? TONE_CLASSES[step.tone].text : "text-neutral-text",
          )}
        >
          {step.label}
        </span>
      )}
    </div>
  )
}

/** Level progression steps: horizontal/grid by default, or equal-height rows filling vertical space. */
export function LevelStepper({ steps, direction = "auto" }: LevelStepperProps) {
  const reduced = Boolean(useReducedMotion())
  const stepsKey = steps.map((step) => `${step.level}:${step.tone}`).join("|")

  const delays = steps.map((step, index) => {
    if (step.tone === "neutral") return -1
    const reachedOrder = steps.slice(0, index).filter((item) => item.tone !== "neutral").length
    return Math.min(400, reachedOrder * 85)
  })
  const activeDelays = delays.filter((delay) => delay >= 0)
  const elapsed = useTimedReveal(activeDelays, reduced, stepsKey)

  if (!steps.length) return null

  const items = steps.map((step, index) => {
    const delay = delays[index] ?? -1
    const filled = delay >= 0 && delay <= elapsed
    return renderLevelStep(step, filled, direction === "vertical", reduced)
  })

  if (direction === "vertical") {
    return (
      <div key={stepsKey} className="flex h-full flex-col gap-1.5">
        {items}
      </div>
    )
  }

  return (
    <div key={stepsKey} className="@container">
      <div className="grid grid-cols-2 gap-1.5 @sm:grid-flow-col @sm:auto-cols-fr">{items}</div>
    </div>
  )
}
