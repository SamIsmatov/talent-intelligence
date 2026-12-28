import { LevelBadge } from "@/components/badges/LevelBadge"
import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { TonePill } from "@/components/badges/TonePill"
import { DataTable } from "@/components/data-display/DataTable"
import type { DataColumn } from "@/components/data-display/dataColumn"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { TeamLink } from "@/components/entities/TeamLink"
import { TextLink } from "@/components/entities/TextLink"
import { paths } from "@/config/paths"
import { levelRank } from "@/domain/runs"
import { INDEX_WEIGHT_LABEL, runResult } from "@/domain/scoring"
import { participation, roleLabel } from "@/domain/students"
import { formatDay } from "@/lib/format"
import type { Student } from "@/types"
import { buildScenarioHistoryRows, runStartTime, type ScenarioHistoryRow } from "./scenarioHistory"
import { ScenarioMarkCell } from "./ScenarioMarkCell"

export interface ScenarioHistoryTableProps {
  student: Student
}

export function ScenarioHistoryTable({ student }: ScenarioHistoryTableProps) {
  const rows = buildScenarioHistoryRows(student)
  const columns: DataColumn<ScenarioHistoryRow>[] = [
    {
      key: "scenario",
      header: "Scenario",
      nowrap: true,
      sortValue: ({ entry, run }) => run?.project ?? entry.runCode,
      cell: ({ entry, run }) => <TextLink to={paths.scenarios}>{run?.project ?? entry.runCode}</TextLink>,
    },
    {
      key: "difficulty",
      header: "Difficulty",
      nowrap: true,
      sortValue: ({ run }) => (run ? levelRank(run.level) : null),
      cell: ({ run }) => (run ? <LevelBadge level={run.level} /> : <NotAvailable />),
    },
    {
      key: "team",
      header: "Team",
      nowrap: true,
      sortValue: ({ run }) => run?.teamCode ?? null,
      cell: ({ run }) => (run ? <TeamLink code={run.teamCode} /> : <NotAvailable />),
    },
    {
      key: "role",
      header: "Role",
      nowrap: true,
      sortValue: ({ entry }) => roleLabel(entry.role),
      cell: ({ entry }) => roleLabel(entry.role),
    },
    {
      key: "dates",
      header: "Dates",
      nowrap: true,
      sortValue: ({ run }) => runStartTime(run),
      cell: ({ run }) => (run ? `${formatDay(run.start)} – ${formatDay(run.end)}` : <NotAvailable />),
    },
    {
      key: "status",
      header: "Status",
      nowrap: true,
      sortValue: ({ entry }) => participation(entry).label,
      cell: ({ entry }) => {
        const status = participation(entry)
        return (
          <TonePill tone={status.tone} dot>
            {status.label}
          </TonePill>
        )
      },
    },
    {
      key: "index",
      header: "Own KPI index",
      align: "right",
      nowrap: true,
      sortValue: ({ entry }) => entry.index,
      cell: ({ entry }) => <ScoreBadge value={entry.index} />,
    },
    {
      key: "facilitatorIndividual",
      header: "Facilitator (individual)",
      align: "right",
      nowrap: true,
      sortValue: ({ entry }) => student.facilitatorMarks[entry.runCode] ?? null,
      cell: ({ entry }) => (
        <ScenarioMarkCell
          value={student.facilitatorMarks[entry.runCode] ?? null}
          missingLabel={entry.completed ? "pending" : "–"}
          title="Facilitator's individual mark"
        />
      ),
    },
    {
      key: "score",
      header: "Scenario score",
      title: `${INDEX_WEIGHT_LABEL.facilitator} facilitator mark + ${INDEX_WEIGHT_LABEL.index} weighted index`,
      align: "right",
      nowrap: true,
      sortValue: ({ entry }) => (entry.completed ? entry.score : null),
      cell: ({ entry }) =>
        entry.completed ? <ScoreBadge value={entry.score} digits={1} /> : <NotAvailable>–</NotAvailable>,
    },
    {
      key: "result",
      header: "Result",
      nowrap: true,
      sortValue: ({ entry }) => runResult(entry).label,
      cell: ({ entry }) => {
        const outcome = runResult(entry)
        return (
          <TonePill tone={outcome.tone} dot>
            {outcome.label}
          </TonePill>
        )
      },
    },
    {
      key: "facilitatorTeam",
      header: "Facilitator (team)",
      align: "right",
      nowrap: true,
      sortValue: ({ run }) => run?.facilitatorScore ?? null,
      cell: ({ run }) => <ScenarioMarkCell value={run?.facilitatorScore ?? null} missingLabel="not yet" />,
    },
  ]

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={({ entry }) => entry.runCode}
      emptyText="No scenario history yet."
    />
  )
}
