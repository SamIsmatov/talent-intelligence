import { useState } from "react"
import { SectionCard } from "@/components/cards/SectionCard"
import { StudentLink } from "@/components/entities/StudentLink"
import { MultiPicker } from "@/components/data-display/MultiPicker"
import { SkillMatrix, type SkillMatrixGroup } from "@/components/visuals/SkillMatrix"
import type { Run, ScoreCategory, Student } from "@/types"
import {
  buildTeamMatrixColumns,
  buildTeamMatrixSections,
  pickFromTeamMatrix,
  teamMatrixOptions,
} from "../lib/teams"

export interface TeamHeatmapCardProps {
  teams: string[]
  runs: Run[]
  students: Student[]
  category: ScoreCategory
}

export function TeamHeatmapCard({ teams, runs, students, category }: TeamHeatmapCardProps) {
  const [picked, setPicked] = useState<string[]>([])
  const columns = buildTeamMatrixColumns(category)
  const sections = buildTeamMatrixSections(teams, runs, students, category)
  const options = teamMatrixOptions(sections)
  // The page filters can hide something that was picked before.
  const visible = options.flatMap((group) => group.items).map((item) => item.value)
  const active = picked.filter((value) => visible.includes(value))
  const groups: SkillMatrixGroup[] = pickFromTeamMatrix(sections, active).map((section) => ({
    title: section.title,
    rows: section.rows.map((row) => ({
      key: row.key,
      label: <StudentLink student={row.student} />,
      values: row.values,
    })),
  }))
  const description =
    category === "Overall"
      ? "Own scores on that team's completed scenarios · hatched = not assessed"
      : `Own skill scores and ${category} summary on that team's completed scenarios · hatched = not assessed`

  return (
    <SectionCard
      title="Skill matrix"
      info={description}
      action={
        teams.length > 1 ? (
          <MultiPicker label="Show" groups={options} value={active} onChange={setPicked} />
        ) : undefined
      }
    >
      <SkillMatrix columns={columns} groups={groups} />
    </SectionCard>
  )
}
