import { LevelBadge } from "@/components/badges/LevelBadge"
import { TonePill } from "@/components/badges/TonePill"
import { Text } from "@/components/text/Text"
import { KanbanCard } from "@/components/visuals/KanbanCard"
import { schedule } from "@/domain/schedule"
import { formatDay, formatNumber, weeksBetween } from "@/lib/format"
import type { Run } from "@/types"

export interface RunKanbanCardProps {
  run: Run
}

export function RunKanbanCard({ run }: RunKanbanCardProps) {
  const isActive = run.status === "active"
  const actualWeeks = run.status === "completed" ? `, took ${weeksBetween(run.start, run.end)}` : ""
  const weeksText = `Planned ${formatNumber(run.plannedWeeks)} weeks${actualWeeks}`
  const runSchedule = schedule(run)

  return (
    <KanbanCard
      title={`${run.project} · ${run.teamCode}`}
      progress={isActive ? (run.progress ?? 0) : undefined}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <LevelBadge level={run.level} />
        <Text variant="caption" as="span" title={weeksText}>
          {formatDay(run.start)} – {formatDay(run.end)}
        </Text>
      </div>
      {isActive && (
        <Text variant="caption">
          Sprint {run.currentSprint}/{run.sprintCount} · {formatNumber(run.daysLeft)} days left
        </Text>
      )}
      {runSchedule && (
        <div className="flex items-center gap-1.5">
          <TonePill tone={runSchedule.tone} dot title={runSchedule.note}>
            {runSchedule.label}
          </TonePill>
        </div>
      )}
    </KanbanCard>
  )
}
