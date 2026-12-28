import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { SectionCard } from "@/components/cards/SectionCard"
import { DataTable } from "@/components/data-display/DataTable"
import type { DataColumn } from "@/components/data-display/dataColumn"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { runTitle } from "@/domain/runs"
import { historyNewestFirst, participation, runKpiScore } from "@/domain/students"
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
      header: "Delivered",
      title: "D1: delivered share",
      align: "right",
      sortValue: (entry) => runKpiScore(entry, "D1"),
      cell: (entry) => <ScoreBadge value={runKpiScore(entry, "D1")} />,
    },
    {
      key: "q1",
      header: "First pass",
      title: "Q1: tickets approved on the first review",
      align: "right",
      sortValue: (entry) => runKpiScore(entry, "Q1"),
      cell: (entry) => <ScoreBadge value={runKpiScore(entry, "Q1")} />,
    },
    {
      key: "c1",
      header: "Reviews",
      title: "C1: reviews done",
      align: "right",
      sortValue: (entry) => runKpiScore(entry, "C1"),
      cell: (entry) => <ScoreBadge value={runKpiScore(entry, "C1")} />,
    },
  ]

  return (
    <SectionCard title="Delivery by scenario">
      <DataTable
        columns={columns}
        rows={historyNewestFirst(student)}
        rowKey={(entry) => entry.runCode}
        emptyText="No scenario history yet."
      />
    </SectionCard>
  )
}
