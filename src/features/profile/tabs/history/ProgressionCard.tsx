import { SectionCard } from "@/components/cards/SectionCard"
import { LevelStepper } from "@/components/visuals/LevelStepper"
import { snapshot } from "@/data"
import { INDEX_WEIGHT_LABEL, levelProgress } from "@/domain/scoring"
import type { Student } from "@/types"

export interface ProgressionCardProps {
  student: Student
}

export function ProgressionCard({ student }: ProgressionCardProps) {
  return (
    <SectionCard
      title="Progression"
      info={`A level is passed with a scenario score of ${snapshot.passMark}+ (${INDEX_WEIGHT_LABEL.facilitator} facilitator mark + ${INDEX_WEIGHT_LABEL.index} index) after the facilitator's assessment. Below ${snapshot.passMark}: retake the level on another project.`}
    >
      <LevelStepper steps={levelProgress(student)} />
    </SectionCard>
  )
}
