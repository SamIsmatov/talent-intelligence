import { SectionCard } from "@/components/cards/SectionCard"
import { StudentLink } from "@/components/entities/StudentLink"
import { SkillMatrix, type SkillMatrixGroup } from "@/components/visuals/SkillMatrix"
import type { Run, ScoreCategory, Student } from "@/types"
import { buildTeamMatrixColumns, buildTeamMatrixSections } from "../lib/teams"

export interface TeamHeatmapCardProps {
  teams: string[]
  runs: Run[]
  students: Student[]
  category: ScoreCategory
}

export function TeamHeatmapCard({ teams, runs, students, category }: TeamHeatmapCardProps) {
  const columns = buildTeamMatrixColumns(category)
  const groups: SkillMatrixGroup[] = buildTeamMatrixSections(teams, runs, students, category).map(
    (section) => ({
      title: section.title,
      rows: section.rows.map((row) => ({
        key: row.key,
        label: <StudentLink student={row.student} />,
        values: row.values,
      })),
    }),
  )
  const description =
    category === "Overall"
      ? "Own scores on that team's completed scenarios · hatched = not assessed"
      : `Own skill scores and ${category} summary on that team's completed scenarios · hatched = not assessed`

  return (
    <SectionCard title="Skill matrix" info={description}>
      <SkillMatrix columns={columns} groups={groups} />
    </SectionCard>
  )
}
