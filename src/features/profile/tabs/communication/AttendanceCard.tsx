import { SectionCard } from "@/components/cards/SectionCard"
import { EmptyState } from "@/components/data-display/EmptyState"
import { ProgressRow } from "@/components/data-display/ProgressRow"
import { runTitle } from "@/domain/runs"
import { historyNewestFirst } from "@/domain/students"
import { formatPercent } from "@/lib/format"
import type { Student } from "@/types"

export interface AttendanceCardProps {
  student: Student
}

export function AttendanceCard({ student }: AttendanceCardProps) {
  const runs = historyNewestFirst(student).filter((entry) => entry.attendance != null)

  return (
    <SectionCard title="Attendance" info="Presence at team meetings, by scenario. Not in the score.">
      {runs.length === 0 ? (
        <EmptyState>No meetings yet.</EmptyState>
      ) : (
        <div className="flex flex-col gap-2">
          {runs.map((entry) => (
            <ProgressRow
              key={entry.runCode}
              label={runTitle(entry.runCode)}
              value={entry.attendance == null ? null : entry.attendance * 100}
              display={formatPercent(entry.attendance)}
              tone="teal"
              size="thick"
            />
          ))}
        </div>
      )}
    </SectionCard>
  )
}
