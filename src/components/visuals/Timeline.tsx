import type { ReactNode } from "react"
import { motion, useReducedMotion } from "motion/react"
import { EmptyState } from "@/components/data-display/EmptyState"
import { GrowBar } from "@/components/motion/GrowBar"
import { EASE, SPRING, staggerDelay } from "@/lib/motion"
import { TONE_CLASSES } from "@/lib/tones"
import { cn } from "@/lib/utils"
import type { Tone } from "@/types"
import { buildRowDelaysMs, useTimedReveal } from "./staggerReady"
import { buildTimelineScale } from "./timelineScale"

export interface TimelineRow {
  key: string
  label: ReactNode
  start: number
  end: number
  progress: number
  tone: Tone
  title?: string
}

export interface TimelineProps {
  rows: TimelineRow[]
  now: number
}

const ROW_LAYOUT = "flex items-center gap-2"
const LABEL_WIDTH = "w-28 shrink-0 sm:w-52 md:w-68"

/** Gantt-style timeline with whole-week date ticks, progress bars and a `now` marker. */
export function Timeline({ rows, now }: TimelineProps) {
  const reduced = Boolean(useReducedMotion())
  const delays = buildRowDelaysMs(rows.length)
  const elapsed = useTimedReveal(delays, reduced)

  if (!rows.length) {
    return <EmptyState>No scenario in view.</EmptyState>
  }

  const { ticks, toPercent } = buildTimelineScale(rows, now)
  const nowPercent = toPercent(now)
  const lastDelaySec = staggerDelay(Math.max(0, rows.length - 1), rows.length)
  const markDelay = lastDelaySec + 0.45

  return (
    <div className="min-w-0">
      <div className={cn(ROW_LAYOUT, "h-5 px-1.5 text-xs text-muted-foreground tabular-nums")}>
        <div className={LABEL_WIDTH} aria-hidden="true" />
        <div className="relative h-full min-w-0 flex-1">
          {ticks.map((tick, index) => (
            <span
              key={tick.time}
              className={cn(
                "absolute top-0 whitespace-nowrap",
                index % 2 === 1 && ticks.length > 5 && "hidden sm:inline",
              )}
              style={{
                left: `${tick.percent.toFixed(2)}%`,
                transform: `translateX(-${tick.percent.toFixed(2)}%)`,
              }}
            >
              <motion.span
                className="inline-block"
                initial={reduced ? false : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : { ...SPRING.snappy, delay: markDelay * 0.75 + staggerDelay(index, ticks.length) * 0.4 }
                }
              >
                {tick.label}
              </motion.span>
            </span>
          ))}
        </div>
      </div>

      {rows.map((row, index) => {
        const left = toPercent(row.start)
        const width = Math.max(0, toPercent(Math.max(row.start, row.end)) - left)
        const progress = Math.max(0, Math.min(1, row.progress))
        const rowReady = (delays[index] ?? 0) <= elapsed
        return (
          <div
            key={row.key}
            className={cn(
              ROW_LAYOUT,
              "min-h-9 items-stretch rounded-md px-1.5",
              index % 2 === 1 && "bg-muted/50",
            )}
          >
            <div className={cn(LABEL_WIDTH, "self-center py-1 text-sm sm:truncate")}>{row.label}</div>
            <div className="relative min-w-0 flex-1">
              <motion.div
                title={row.title}
                className={cn(
                  "absolute top-1/2 h-5 min-w-1 -translate-y-1/2 overflow-hidden rounded-md",
                  TONE_CLASSES[row.tone].soft,
                )}
                style={{ left: `${left.toFixed(2)}%`, width: `${width.toFixed(2)}%` }}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: rowReady ? 1 : 0 }}
                transition={reduced ? { duration: 0 } : { duration: 0.18, ease: EASE.enter }}
              >
                <GrowBar
                  percent={rowReady ? progress * 100 : 0}
                  tone={row.tone}
                  className="h-full rounded-md"
                />
              </motion.div>
              {row.title && <span className="sr-only">{row.title}</span>}
              <div
                title="Snapshot date"
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 z-10 w-0.5"
                style={{
                  left: `${nowPercent.toFixed(2)}%`,
                  transform: `translateX(-${nowPercent.toFixed(2)}%)`,
                }}
              >
                <motion.div
                  className="size-full bg-danger"
                  style={{ transformOrigin: "top" }}
                  initial={reduced ? false : { opacity: 0, scaleY: 0 }}
                  animate={{ opacity: 1, scaleY: 1 }}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : {
                          duration: 0.22,
                          ease: EASE.enter,
                          delay: markDelay + staggerDelay(index, rows.length) * 0.35,
                        }
                  }
                />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
