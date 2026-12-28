import { RunStatusBadge } from "@/components/badges/RunStatusBadge"
import { TonePill } from "@/components/badges/TonePill"
import type { DataColumn } from "@/components/data-display/dataColumn"
import { DataTable } from "@/components/data-display/DataTable"
import { TeamLink } from "@/components/entities/TeamLink"
import { RUN_STATUS_ORDER, runStatusLabel, runTitle } from "@/domain/runs"
import type { RunCheckRow, TrustCheck } from "../lib/trust"

export interface ScenarioChecksTableProps {
  rows: RunCheckRow[]
}

function checkColumn(
  key: string,
  header: string,
  select: (row: RunCheckRow) => TrustCheck,
  sortFirst?: "asc" | "desc",
): DataColumn<RunCheckRow> {
  return {
    key,
    header,
    nowrap: true,
    cell: (row) => {
      const check = select(row)
      return (
        <TonePill tone={check.tone} dot title={check.title}>
          {check.label}
        </TonePill>
      )
    },
    sortValue: (row) => select(row).sortKey,
    sortFirst,
  }
}

const COLUMNS: DataColumn<RunCheckRow>[] = [
  {
    key: "scenario",
    header: "Scenario",
    nowrap: true,
    cell: (row) => (
      <span className="inline-flex items-baseline gap-1.5">
        <span>{runTitle(row.run.code)}</span>
        <TeamLink code={row.run.teamCode} />
      </span>
    ),
    sortValue: (row) => `${runTitle(row.run.code)} ${row.run.teamCode}`,
  },
  {
    key: "status",
    header: "Status",
    nowrap: true,
    cell: (row) => <RunStatusBadge run={row.run} />,
    sortValue: (row) => RUN_STATUS_ORDER.indexOf(runStatusLabel(row.run)),
  },
  checkColumn("members", "Members", (row) => row.members, "desc"),
  checkColumn("assessment", "Assessment", (row) => row.assessment),
  checkColumn("individualMarks", "Individual marks", (row) => row.individualMarks),
  checkColumn("kpiIndex", "KPI index", (row) => row.kpiIndex),
  checkColumn("unassignedTickets", "Unassigned tickets", (row) => row.unassignedTickets, "desc"),
]

export function ScenarioChecksTable({ rows }: ScenarioChecksTableProps) {
  return (
    <DataTable
      columns={COLUMNS}
      rows={rows}
      rowKey={(row) => row.run.code}
      emptyText="No scenario has started."
    />
  )
}
