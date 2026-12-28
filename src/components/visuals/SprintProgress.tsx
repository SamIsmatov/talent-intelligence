import { motion, useReducedMotion } from "motion/react"
import { TonePill } from "@/components/badges/TonePill"
import { EmptyState } from "@/components/data-display/EmptyState"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { GrowBar } from "@/components/motion/GrowBar"
import { Text } from "@/components/text/Text"
import type { ScenarioProgress } from "@/domain/progress"
import { formatNumber } from "@/lib/format"
import { EASE } from "@/lib/motion"
import { scoreTone, TONE_CLASSES } from "@/lib/tones"
import { cn } from "@/lib/utils"
import type { Tone } from "@/types"
import { computeSprintGridStepMs, useTimedReveal } from "./staggerReady"

export interface SprintProgressProps {
  rows: ScenarioProgress[]
}

function describeChange(change: number | null): { text: string; tone: Tone } | null {
  if (change == null) return null
  const rounded = Math.round(change * 10) / 10
  const clean = Math.abs(rounded) < 0.05 ? 0 : rounded
  const tone: Tone = Math.abs(clean) < 1 ? "neutral" : clean > 0 ? "success" : "danger"
  const sign = clean > 0 ? "+" : ""
  return { text: `${sign}${clean.toFixed(1)}`, tone }
}

/** Scenario-by-sprint bar matrix where all scenarios align on shared sprint columns. */
export function SprintProgress({ rows }: SprintProgressProps) {
  const reduced = Boolean(useReducedMotion())
  const sprintNumbers = [...new Set(rows.flatMap((row) => row.sprints.map((item) => item.sprint)))].sort(
    (first, second) => first - second,
  )
  const stepMs = computeSprintGridStepMs(rows.length, sprintNumbers.length)
  const cellDelays = rows.flatMap((_, rowIndex) =>
    sprintNumbers.map((__, sprintIndex) => Math.round((rowIndex + sprintIndex) * stepMs)),
  )
  const elapsed = useTimedReveal(cellDelays, reduced)

  if (!rows.length || !sprintNumbers.length) {
    return <EmptyState>No sprint data yet.</EmptyState>
  }

  return (
    <div className="-m-1 min-h-0 flex-1 overflow-x-auto p-1">
      <div
        className="grid h-full items-center gap-2"
        style={{
          gridTemplateColumns: `minmax(10rem, 14rem) repeat(${sprintNumbers.length}, minmax(4.75rem, 1fr)) 4rem`,
          gridTemplateRows: "max-content",
          gridAutoRows: "minmax(min-content, 5rem)",
        }}
      >
        <div className="text-xs font-medium text-muted-foreground">Scenario</div>
        {sprintNumbers.map((sprint) => (
          <div key={sprint} className="text-center text-xs font-medium text-muted-foreground">
            {`Sprint ${sprint}`}
          </div>
        ))}
        <div className="text-right text-xs font-medium text-muted-foreground">Change</div>

        {rows.map((row, rowIndex) => {
          const change = describeChange(row.change)
          return (
            <div key={row.runCode} className="contents">
              <div className="flex min-w-0 flex-col gap-1">
                <Text variant="strong" as="div" truncate title={`${row.title} · ${row.teamCode}`}>
                  {row.title}
                </Text>
                <div className="flex min-w-0 items-center gap-1.5">
                  <Text variant="caption" as="span">
                    {row.teamCode}
                  </Text>
                  <TonePill tone={row.status.tone} dot>
                    {row.status.label}
                  </TonePill>
                </div>
              </div>

              {sprintNumbers.map((sprint, sprintIndex) => {
                const value = row.sprints.find((item) => item.sprint === sprint)?.index ?? null
                if (value == null) {
                  return (
                    <div
                      key={sprint}
                      title={`Sprint ${sprint}: not available`}
                      className="grid h-full max-h-12 min-h-7 place-items-center rounded-md bg-muted text-xs text-muted-foreground"
                    >
                      –
                    </div>
                  )
                }

                const clamped = Math.max(0, Math.min(100, value))
                const tone = scoreTone(value)
                const inside = clamped >= 55
                const shown = formatNumber(value, 1)
                const delay = Math.round((rowIndex + sprintIndex) * stepMs)
                const ready = delay <= elapsed

                return (
                  <div
                    key={sprint}
                    title={`Sprint ${sprint}: ${shown}`}
                    className="relative h-full max-h-12 min-h-7 overflow-hidden rounded-md bg-muted"
                  >
                    <div className="absolute inset-0">
                      <GrowBar percent={ready ? clamped : 0} tone={tone} className="rounded-md" />
                    </div>
                    <motion.span
                      initial={reduced ? false : { opacity: 0 }}
                      animate={{ opacity: ready ? 1 : 0 }}
                      transition={
                        reduced
                          ? { duration: 0 }
                          : { duration: 0.18, ease: EASE.enter, delay: ready ? (inside ? 0.35 : 0.15) : 0 }
                      }
                      style={
                        inside
                          ? { right: `${(100 - clamped).toFixed(1)}%` }
                          : { left: `${clamped.toFixed(1)}%` }
                      }
                      className={cn(
                        "pointer-events-none absolute top-1/2 -translate-y-1/2 text-xs font-semibold tabular-nums",
                        inside ? "pr-1.5 text-primary-foreground" : cn("pl-1.5", TONE_CLASSES[tone].text),
                      )}
                    >
                      {shown}
                    </motion.span>
                  </div>
                )
              })}

              <div className="text-right text-sm font-semibold tabular-nums">
                {change ? (
                  <span className={TONE_CLASSES[change.tone].text}>{change.text}</span>
                ) : (
                  <NotAvailable>–</NotAvailable>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
