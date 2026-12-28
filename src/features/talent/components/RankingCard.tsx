import { ReadinessBadge } from "@/components/badges/ReadinessBadge"
import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { SectionCard } from "@/components/cards/SectionCard"
import { DataTable } from "@/components/data-display/DataTable"
import type { DataColumn } from "@/components/data-display/dataColumn"
import { TeamLinks } from "@/components/entities/TeamLinks"
import { TextLink } from "@/components/entities/TextLink"
import { paths } from "@/config/paths"
import { snapshot } from "@/data"
import { INDEX_WEIGHT_LABEL, overallNote, SKILL_GROUPS } from "@/domain/scoring"
import { READINESS_ORDER } from "@/domain/students"
import { describeTalentSort, type RankedTalentRow } from "@/features/talent/lib/talentData"
import { formatPercent } from "@/lib/format"
import { GROUP_SHORT_LABEL } from "@/lib/tones"
import { useViewStore } from "@/store/useViewStore"
import type { ScoreCategory, ScoreRange } from "@/types"
import { CompareRowButton } from "./CompareRowButton"
import { RankingFacilitatorCell } from "./RankingFacilitatorCell"
import { RankingStudentCell } from "./RankingStudentCell"

export interface RankingCardProps {
  rows: RankedTalentRow[]
  category: ScoreCategory
  score: ScoreRange
}

export function RankingCard({ rows, category, score }: RankingCardProps) {
  const talentSort = useViewStore((state) => state.talentSort)
  const compareIds = useViewStore((state) => state.compareIds)
  const setView = useViewStore((state) => state.set)
  const chosenCount = (compareIds ?? []).length

  const columns: DataColumn<RankedTalentRow>[] = [
    {
      key: "rank",
      header: "#",
      nowrap: true,
      sortValue: (r) => r.rank,
      sortFirst: "asc",
      cell: (r) => r.rank,
    },
    {
      key: "student",
      header: "Student",
      wide: true,
      sortValue: (r) => r.student.name,
      cell: ({ student }) => <RankingStudentCell student={student} />,
    },
    {
      key: "team",
      header: "Team",
      sortValue: (r) => r.student.teams.join(", ") || null,
      cell: ({ student }) => <TeamLinks codes={student.teams} />,
    },
    {
      key: "readiness",
      header: "Readiness",
      nowrap: true,
      sortValue: (r) => READINESS_ORDER.indexOf(r.student.readiness),
      cell: ({ student }) => (
        <ReadinessBadge readiness={student.readiness} reason={student.readinessReason} />
      ),
    },
    {
      key: "overall",
      header: "Overall",
      align: "right",
      nowrap: true,
      sortValue: (r) => r.student.overall,
      cell: ({ student }) => (
        <ScoreBadge value={student.overall} digits={1} title={overallNote(student) || undefined} />
      ),
    },
    {
      key: "facilitator",
      header: "Facil.",
      title: `Facilitator's individual mark (${INDEX_WEIGHT_LABEL.facilitator} of Overall)`,
      align: "right",
      nowrap: true,
      sortValue: (r) => r.student.facilitatorScore,
      cell: ({ student }) => <RankingFacilitatorCell score={student.facilitatorScore} />,
    },
    ...SKILL_GROUPS.map((group): DataColumn<RankedTalentRow> => ({
      key: group,
      header: GROUP_SHORT_LABEL[group],
      title: `${group} (${snapshot.weights[group]}%)`,
      align: "right",
      nowrap: true,
      sortValue: (r) => r.student.groups[group],
      cell: ({ student }) => <ScoreBadge value={student.groups[group]} />,
    })),
    {
      key: "evidence",
      header: "Evidence",
      align: "right",
      nowrap: true,
      sortValue: (r) => r.student.coverage,
      cell: ({ student }) => (
        <span title={`${student.evidenceKpiCount} KPI values`}>{formatPercent(student.coverage)}</span>
      ),
    },
    {
      key: "compare",
      header: "",
      title: "Compare students",
      nowrap: true,
      cell: ({ student }) => <CompareRowButton student={student} />,
    },
  ]

  return (
    <SectionCard
      title="Ranking"
      info={describeTalentSort(talentSort, category, score)}
      action={
        chosenCount >= 2 ? (
          <TextLink to={paths.compare}>{`Compare ${chosenCount} students`}</TextLink>
        ) : undefined
      }
      scroll
    >
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.student.id}
        emptyText="No student in view has enough evidence to rank."
        sort={talentSort}
        onSortChange={(nextSort) => setView({ talentSort: nextSort })}
      />
    </SectionCard>
  )
}
