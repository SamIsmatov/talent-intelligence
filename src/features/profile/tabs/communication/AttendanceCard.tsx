import { TonePill } from "@/components/badges/TonePill"
import { SectionCard } from "@/components/cards/SectionCard"
import { DataTable } from "@/components/data-display/DataTable"
import type { DataColumn } from "@/components/data-display/dataColumn"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { runTitle } from "@/domain/runs"
import { historyNewestFirst, participation } from "@/domain/students"
import { formatPercent } from "@/lib/format"
import type { Student, StudentRun } from "@/types"

export interface AttendanceCardProps {
  student: Student
}

export function AttendanceCard({ student }: AttendanceCardProps) {
  const columns: DataColumn<StudentRun>[] = [
    {
      key: "scenario",
      header: "Scenario",
      sortValue: (entry) => runTitle(entry.runCode),
      cell: (entry) => runTitle(entry.runCode),
    },
    {
      key: "status",
      header: "Status",
      nowrap: true,
      sortValue: (entry) => participation(entry).label,
      cell: (entry) => {
        const status = participation(entry)
        return (
          <TonePill tone={status.tone} dot>
            {status.label}
          </TonePill>
        )
      },
    },
    {
      key: "attendance",
      header: "Attendance",
      align: "right",
      sortValue: (entry) => entry.attendance,
      cell: (entry) =>
        entry.attendance == null ? <NotAvailable>–</NotAvailable> : formatPercent(entry.attendance),
    },
  ]

  return (
    <SectionCard title="Meeting attendance" info="Presence at team meetings. Not in the score.">
      <div className="flex flex-col gap-3">
        <DataTable
          columns={columns}
          rows={historyNewestFirst(student)}
          rowKey={(entry) => entry.runCode}
          emptyText="No scenario history yet."
        />
      </div>
    </SectionCard>
  )
}
