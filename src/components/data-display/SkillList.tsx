import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { snapshot } from "@/data"
import type { SkillScore } from "@/types"
import { ItemList } from "./ItemList"
import { ItemRow } from "./ItemRow"

export interface SkillListProps {
  skills: SkillScore[]
  emptyText?: string
}

export function SkillList({ skills, emptyText = "No skill areas." }: SkillListProps) {
  return (
    <ItemList emptyText={emptyText}>
      {skills.map((skill) => {
        const groupLabel = skill.group ? `${skill.group} · ${snapshot.weights[skill.group]}%` : "not weighted"

        return (
          <ItemRow
            key={skill.area}
            title={skill.area}
            detail={groupLabel}
            trailing={<ScoreBadge value={skill.score} />}
          />
        )
      })}
    </ItemList>
  )
}
