import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { DataTable } from "@/components/data-display/DataTable"
import type { DataColumn } from "@/components/data-display/dataColumn"
import { Disclosure } from "@/components/data-display/Disclosure"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { roleLabel } from "@/domain/students"
import { formatPercent } from "@/lib/format"
import type { ScenarioContribution } from "../lib/scenarioData"
import { ContributorNameCell } from "./ContributorNameCell"

export interface ScenarioContributionsSectionProps {
  contributions: ScenarioContribution[]
  defaultOpen?: boolean
}

const CONTRIBUTION_COLUMNS: DataColumn<ScenarioContribution>[] = [
  {
    key: "student",
    header: "Student",
    cell: (row) => <ContributorNameCell contribution={row} />,
    sortValue: (row) => row.student.name,
  },
  {
    key: "role",
    header: "Role",
    cell: (row) => roleLabel(row.entry.role),
    sortValue: (row) => roleLabel(row.entry.role),
  },
  {
    key: "index",
    header: "KPI index",
    align: "right",
    cell: (row) => <ScoreBadge value={row.entry.index} />,
    sortValue: (row) => row.entry.index,
  },
  {
    key: "technical",
    header: "Technical",
    align: "right",
    cell: (row) => <ScoreBadge value={row.technicalScore} />,
    sortValue: (row) => row.technicalScore,
  },
  {
    key: "attendance",
    header: "Attendance",
    align: "right",
    cell: (row) =>
      row.entry.attendance == null ? <NotAvailable>–</NotAvailable> : formatPercent(row.entry.attendance),
    sortValue: (row) => row.entry.attendance,
  },
]

export function ScenarioContributionsSection({
  contributions,
  defaultOpen = false,
}: ScenarioContributionsSectionProps) {
  return (
    <Disclosure title={`Individual contributions (${contributions.length})`} defaultOpen={defaultOpen}>
      <DataTable
        columns={CONTRIBUTION_COLUMNS}
        rows={contributions}
        rowKey={(row) => row.student.id}
        emptyText="No contributions recorded."
      />
    </Disclosure>
  )
}
