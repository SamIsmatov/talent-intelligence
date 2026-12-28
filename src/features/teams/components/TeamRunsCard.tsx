import { LevelBadge } from "@/components/badges/LevelBadge"
import { RunStatusBadge } from "@/components/badges/RunStatusBadge"
import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { SectionCard } from "@/components/cards/SectionCard"
import { DataTable } from "@/components/data-display/DataTable"
import type { DataColumn } from "@/components/data-display/dataColumn"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { levelRank, RUN_STATUS_ORDER, runStatusLabel } from "@/domain/runs"
import { formatDay, formatPercent, parseDay } from "@/lib/format"
import type { Run } from "@/types"

export interface TeamRunsCardProps {
  runs: Run[]
}

const TEAM_RUN_COLUMNS: DataColumn<Run>[] = [
  {
    key: "project",
    header: "Project",
    cell: (run) => run.project,
    sortValue: (run) => run.project,
  },
  {
    key: "level",
    header: "Level",
    nowrap: true,
    cell: (run) => <LevelBadge level={run.level} />,
    sortValue: (run) => levelRank(run.level),
  },
  {
    key: "status",
    header: "Status",
    nowrap: true,
    cell: (run) => <RunStatusBadge run={run} />,
    sortValue: (run) => RUN_STATUS_ORDER.indexOf(runStatusLabel(run)),
  },
  {
    key: "dates",
    header: "Dates",
    nowrap: true,
    cell: (run) => `${formatDay(run.start)} – ${formatDay(run.end)}`,
    sortValue: (run) => parseDay(run.start).getTime(),
  },
  {
    key: "kpiIndex",
    header: "KPI index",
    align: "right",
    nowrap: true,
    cell: (run) => (
      <ScoreBadge
        value={run.kpiIndex}
        digits={1}
        title={run.kpiIndex == null ? "Not started yet" : undefined}
      />
    ),
    sortValue: (run) => run.kpiIndex,
  },
  {
    key: "facilitator",
    header: "Facilitator",
    align: "right",
    nowrap: true,
    cell: (run) => (
      <ScoreBadge
        value={run.facilitatorScore}
        digits={1}
        title={run.facilitatorScore == null ? "No facilitator score yet" : undefined}
      />
    ),
    sortValue: (run) => run.facilitatorScore,
  },
  {
    key: "goalsMet",
    header: "Goals met",
    align: "right",
    nowrap: true,
    cell: (run) => (run.goalsMet == null ? <NotAvailable /> : formatPercent(run.goalsMet)),
    sortValue: (run) => run.goalsMet,
  },
]

export function TeamRunsCard({ runs }: TeamRunsCardProps) {
  return (
    <SectionCard title="Scenario runs">
      <DataTable
        columns={TEAM_RUN_COLUMNS}
        rows={runs}
        rowKey={(run) => run.code}
        defaultSort={{ key: "dates", direction: "asc" }}
        emptyText="No scenario run matches the filters."
      />
    </SectionCard>
  )
}
