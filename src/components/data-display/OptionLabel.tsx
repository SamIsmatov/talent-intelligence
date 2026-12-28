import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react"
import { EASE } from "@/lib/motion"

export interface OptionLabelProps {
  valueKey: string
  text: string
  direction: 1 | -1
}

export function OptionLabel({ valueKey, text, direction }: OptionLabelProps) {
  const reduced = Boolean(useReducedMotionConfig())

  return (
    <span className="relative inline-grid overflow-hidden align-bottom text-heading">
      <AnimatePresence mode="popLayout" initial={false} custom={direction}>
        <motion.span
          key={valueKey}
          custom={direction}
          variants={
            reduced
              ? {
                  enter: { opacity: 1, y: 0, filter: "blur(0px)" },
                  shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0 } },
                  exit: { opacity: 0, transition: { duration: 0 } },
                }
              : {
                  enter: (dir: 1 | -1) => ({ opacity: 0, y: dir * 10, filter: "blur(2px)" }),
                  shown: {
                    opacity: 1,
                    y: 0,
                    filter: "blur(0px)",
                    transition: { duration: 0.2, ease: EASE.enter },
                  },
                  exit: (dir: 1 | -1) => ({
                    opacity: 0,
                    y: -dir * 10,
                    filter: "blur(2px)",
                    transition: { duration: 0.14, ease: EASE.exit },
                  }),
                }
          }
          initial="enter"
          animate="shown"
          exit="exit"
          className="col-start-1 row-start-1 truncate"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
