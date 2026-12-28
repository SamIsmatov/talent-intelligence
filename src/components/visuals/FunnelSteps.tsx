import { useReducedMotion } from "motion/react"
import { EmptyState } from "@/components/data-display/EmptyState"
import { GrowBar } from "@/components/motion/GrowBar"
import { buildRowDelaysMs, useTimedReveal } from "./staggerReady"

export interface FunnelStep {
  label: string
  count: number
  note?: string
}

export interface FunnelStepsProps {
  steps: FunnelStep[]
}

/** Horizontal funnel bars sized relative to the first step, keeping text readable on both fills. */
export function FunnelSteps({ steps }: FunnelStepsProps) {
  const reduced = Boolean(useReducedMotion())
  const delays = buildRowDelaysMs(steps.length)
  const elapsed = useTimedReveal(delays, reduced)

  if (!steps.length) {
    return <EmptyState>No data in this view.</EmptyState>
  }

  const base = steps[0]?.count ?? 0

  return (
    <div className="flex flex-1 flex-col gap-3">
      {steps.map((step, index) => {
        const share = base > 0 ? Math.max(0, Math.min(1, step.count / base)) : 0
        const ready = (delays[index] ?? 0) <= elapsed
        const activeShare = ready ? share : 0
        const percent = Math.round(share * 100)
        const countLabel = `${step.count} (${percent}%)`

        return (
          <div key={step.label} title={step.note} className="flex max-h-14 min-h-9 flex-1">
            <div className="relative w-full overflow-hidden rounded-lg bg-muted">
              <div className="flex h-full items-center justify-between gap-3 px-3">
                <span className="min-w-0 truncate text-sm font-semibold text-heading">{step.label}</span>
                <span className="shrink-0 text-sm font-semibold text-heading tabular-nums">{countLabel}</span>
              </div>
              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <GrowBar
                  percent={activeShare * 100}
                  tone="info"
                  className="flex h-full items-center justify-between gap-3 rounded-lg px-3"
                >
                  <span className="min-w-0 truncate text-sm font-semibold text-primary-foreground">
                    {step.label}
                  </span>
                  <span className="shrink-0 text-sm font-semibold text-primary-foreground tabular-nums">
                    {countLabel}
                  </span>
                </GrowBar>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
