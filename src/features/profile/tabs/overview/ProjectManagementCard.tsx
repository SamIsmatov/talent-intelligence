import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { SectionCard } from "@/components/cards/SectionCard"
import type { DataColumn } from "@/components/data-display/dataColumn"
import { DataTable } from "@/components/data-display/DataTable"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { snapshot } from "@/data"
import { PM_KPIS, pmAverage, pmRuns, pmScore } from "@/domain/pm"
import { runTitle } from "@/domain/runs"
import { participation, roleLabel } from "@/domain/students"
import { formatNumber } from "@/lib/format"
import type { Student, StudentRun } from "@/types"

export interface ProjectManagementCardProps {
  student: Student
}

const COLUMNS: DataColumn<StudentRun>[] = [
  {
    key: "scenario",
    header: "Scenario",
    sortValue: (row) => runTitle(row.runCode),
    cell: (row) => (
      <>
        <span>{runTitle(row.runCode)}</span>
        {!row.completed && (
          <>
            {" "}
            <NotAvailable>{`(${participation(row).label.toLowerCase()})`}</NotAvailable>
          </>
        )}
      </>
    ),
  },
  {
    key: "role",
    header: "Role",
    sortValue: (row) => roleLabel(row.role),
    cell: (row) => roleLabel(row.role),
  },
  ...PM_KPIS.map((code): DataColumn<StudentRun> => ({
    key: code,
    header: snapshot.kpis[code]?.name ?? code,
    title: snapshot.kpis[code]?.definition ?? "",
    align: "right",
    sortValue: (row) => row.pmScores?.[code] ?? null,
    cell: (row) => <ScoreBadge value={row.pmScores?.[code] ?? null} title="No data yet" />,
  })),
  {
    key: "pmScore",
    header: "PM score",
    align: "right",
    sortValue: (row) => pmScore(row),
    cell: (row) => <ScoreBadge value={pmScore(row)} digits={1} />,
  },
]

export function ProjectManagementCard({ student }: ProjectManagementCardProps) {
  const runs = pmRuns(student)
  if (runs.length === 0) return null

  const averageScore = pmAverage(student)
  const title =
    averageScore == null ? "Project management" : `Project management · ${formatNumber(averageScore)}`

  return (
    <SectionCard title={title} info="Scores as project manager. Not part of the overall score.">
      <DataTable columns={COLUMNS} rows={runs} rowKey={(row) => row.runCode} />
    </SectionCard>
  )
}
