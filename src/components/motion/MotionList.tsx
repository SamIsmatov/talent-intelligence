import { useState, type ReactNode } from "react"
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react"
import { EASE, SPRING, staggerDelay } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { RevealContext } from "./RevealContext"

export interface MotionListProps<T> {
  items: T[]
  itemKey: (item: T) => string
  render: (item: T, index: number) => ReactNode
  className?: string
  as?: "ul" | "div"
}

export function MotionList<T>({ items, itemKey, render, className, as = "div" }: MotionListProps<T>) {
  const reduced = Boolean(useReducedMotionConfig())
  const keys = items.map(itemKey)
  const [tracking, setTracking] = useState<{ seen: Set<string>; fresh: string[] }>(() => ({
    seen: new Set(keys),
    fresh: keys,
  }))

  if (tracking.seen.size !== keys.length || keys.some((key) => !tracking.seen.has(key))) {
    const fresh = keys.filter((key) => !tracking.seen.has(key))
    setTracking({ seen: new Set(keys), fresh })
  }

  const freshOrder = new Map(tracking.fresh.map((key, idx) => [key, idx]))
  const Container = as === "ul" ? "ul" : "div"
  const Item = as === "ul" ? motion.li : motion.div

  return (
    <RevealContext value={true}>
      <Container className={cn("relative", className)}>
        <AnimatePresence mode="popLayout">
          {items.map((item, index) => {
            const key = keys[index]
            const enterOrder = freshOrder.get(key) ?? 0
            const delay = staggerDelay(enterOrder, Math.max(tracking.fresh.length, 1))

            return (
              <Item
                key={key}
                layout={reduced ? false : "position"}
                initial={reduced ? false : { opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  reduced
                    ? { opacity: 0, transition: { duration: 0 } }
                    : { opacity: 0, scale: 0.92, transition: { duration: 0.15, ease: EASE.exit } }
                }
                transition={
                  reduced
                    ? { duration: 0 }
                    : {
                        opacity: { duration: 0.18, ease: EASE.enter, delay },
                        y: { ...SPRING.smooth, delay },
                        scale: { ...SPRING.snappy, delay },
                        layout: SPRING.smooth,
                      }
                }
                className="min-w-0"
              >
                {render(item, index)}
              </Item>
            )
          })}
        </AnimatePresence>
      </Container>
    </RevealContext>
  )
}
