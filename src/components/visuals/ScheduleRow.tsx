import { type ReactNode, useLayoutEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import { TonePill } from "@/components/badges/TonePill"
import { GrowBar } from "@/components/motion/GrowBar"
import { Text } from "@/components/text/Text"
import type { schedule } from "@/domain/schedule"
import { formatPercent } from "@/lib/format"
import { SPRING, staggerDelay } from "@/lib/motion"

export type ScheduleInfo = NonNullable<ReturnType<typeof schedule>>

export interface ScheduleRowProps {
  label: ReactNode
  schedule: ScheduleInfo
  note?: string
}

/** Running scenario progress bar with a time-elapsed marker and schedule status. */
export function ScheduleRow({ label, schedule: info, note }: ScheduleRowProps) {
  const rowRef = useRef<HTMLDivElement>(null)
  const reduced = Boolean(useReducedMotion())
  const [ready, setReady] = useState(false)

  useLayoutEffect(() => {
    if (reduced) return
    const element = rowRef.current
    const parent = element?.parentElement
    const isWrapped = Boolean(parent && parent.children.length === 1 && parent.parentElement)
    const item = isWrapped ? parent : element
    const list = isWrapped ? parent?.parentElement : parent
    const siblings = list ? Array.from(list.children) : []
    const index = item ? Math.max(0, siblings.indexOf(item)) : 0
    const delayMs = Math.round(staggerDelay(index, Math.max(siblings.length, 1)) * 1000)

    if (delayMs === 0) {
      const rafId = window.requestAnimationFrame(() => setReady(true))
      return () => window.cancelAnimationFrame(rafId)
    }
    const timer = window.setTimeout(() => setReady(true), delayMs)
    return () => window.clearTimeout(timer)
  }, [reduced])

  const isReady = reduced || ready
  const progressPct = Math.max(0, Math.min(100, info.progress * 100))
  const elapsedPct = Math.max(0, Math.min(100, info.elapsed * 100))
  const detail = note ?? info.note

  return (
    <div ref={rowRef} className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 truncate text-base font-medium text-foreground">{label}</div>
        <div className="shrink-0">
          <TonePill tone={info.tone} dot>
            {info.label}
          </TonePill>
        </div>
      </div>
      <div
        title={`${formatPercent(info.progress)} done · ${formatPercent(info.elapsed)} time elapsed`}
        className="relative h-2.5 w-full rounded-full bg-muted"
      >
        <GrowBar percent={isReady ? progressPct : 0} tone={info.tone} className="h-full rounded-full" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-1 -bottom-1 w-0.5"
          style={{
            left: `${elapsedPct.toFixed(1)}%`,
            transform: `translateX(-${elapsedPct.toFixed(1)}%)`,
          }}
        >
          <motion.div
            className="size-full rounded-full bg-heading"
            initial={reduced ? false : { opacity: 0, y: -6, scaleY: 0.6 }}
            animate={{
              opacity: isReady ? 1 : 0,
              y: isReady ? 0 : -6,
              scaleY: isReady ? 1 : 0.6,
            }}
            transition={reduced ? { duration: 0 } : { ...SPRING.snappy, delay: isReady ? 0.45 : 0 }}
          />
        </div>
      </div>
      {detail && (
        <Text variant="caption" truncate>
          {detail}
        </Text>
      )}
    </div>
  )
}
