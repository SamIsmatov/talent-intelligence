import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { SectionCard } from "@/components/cards/SectionCard"
import { DataTable } from "@/components/data-display/DataTable"
import type { DataColumn } from "@/components/data-display/dataColumn"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { Heading } from "@/components/text/Heading"
import { runTitle } from "@/domain/runs"
import { historyNewestFirst, participation, runKpiScore } from "@/domain/students"
import { CurrentActivity } from "@/features/profile/components/CurrentActivity"
import type { Student, StudentRun } from "@/types"

export interface TaskDeliveryCardProps {
  student: Student
}

export function TaskDeliveryCard({ student }: TaskDeliveryCardProps) {
  const columns: DataColumn<StudentRun>[] = [
    {
      key: "scenario",
      header: "Scenario",
      sortValue: (entry) => runTitle(entry.runCode),
      cell: (entry) => (
        <span>
          {runTitle(entry.runCode)}
          {!entry.completed && (
            <>
              {" "}
              <NotAvailable>({participation(entry).label.toLowerCase()})</NotAvailable>
            </>
          )}
        </span>
      ),
    },
    {
      key: "d1",
      header: "D1 delivered",
      align: "right",
      sortValue: (entry) => runKpiScore(entry, "D1"),
      cell: (entry) => <ScoreBadge value={runKpiScore(entry, "D1")} />,
    },
    {
      key: "q1",
      header: "Q1 first-pass",
      align: "right",
      sortValue: (entry) => runKpiScore(entry, "Q1"),
      cell: (entry) => <ScoreBadge value={runKpiScore(entry, "Q1")} />,
    },
    {
      key: "c1",
      header: "C1 reviews",
      align: "right",
      sortValue: (entry) => runKpiScore(entry, "C1"),
      cell: (entry) => <ScoreBadge value={runKpiScore(entry, "C1")} />,
    },
  ]

  return (
    <SectionCard title="Task delivery now" info="Board cards on the current scenario">
      <div className="flex flex-col gap-3">
        <CurrentActivity student={student} />
        <div className="flex flex-col gap-2">
          <Heading level="sub">Per scenario</Heading>
          <DataTable
            columns={columns}
            rows={historyNewestFirst(student)}
            rowKey={(entry) => entry.runCode}
            emptyText="No scenario history yet."
          />
        </div>
      </div>
    </SectionCard>
  )
}
