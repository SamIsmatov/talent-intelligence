import type { DataColumn } from "@/components/data-display/dataColumn"
import { DataTable } from "@/components/data-display/DataTable"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { StudentLink } from "@/components/entities/StudentLink"
import { TeamLink } from "@/components/entities/TeamLink"
import type { StudentGapRow } from "../lib/trust"
import { GapList } from "./GapList"

export interface StudentGapsTableProps {
  rows: StudentGapRow[]
}

const COLUMNS: DataColumn<StudentGapRow>[] = [
  {
    key: "student",
    header: "Student",
    nowrap: true,
    cell: (row) => <StudentLink student={row.student} />,
    sortValue: (row) => row.student.name,
  },
  {
    key: "team",
    header: "Team",
    nowrap: true,
    cell: (row) =>
      row.student.currentTeam ? <TeamLink code={row.student.currentTeam} /> : <NotAvailable>–</NotAvailable>,
    sortValue: (row) => row.student.currentTeam || null,
  },
  {
    key: "blocking",
    header: "Blocks a decision",
    cell: (row) => <GapList items={row.blocking} tone="danger" />,
    sortValue: (row) => row.blocking.length,
    sortFirst: "desc",
  },
  {
    key: "thinner",
    header: "Thinner evidence",
    cell: (row) => <GapList items={row.thinner} tone="warning" />,
    sortValue: (row) => row.thinner.length,
    sortFirst: "desc",
  },
  {
    key: "information",
    header: "Information",
    cell: (row) => <GapList items={row.information} tone="neutral" />,
    sortValue: (row) => row.information.length,
    sortFirst: "desc",
  },
]

export function StudentGapsTable({ rows }: StudentGapsTableProps) {
  return (
    <DataTable columns={COLUMNS} rows={rows} rowKey={(row) => row.student.id} emptyText="Nothing missing." />
  )
}
