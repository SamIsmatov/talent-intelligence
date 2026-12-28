import { SectionCard } from "@/components/cards/SectionCard"
import { EmptyState } from "@/components/data-display/EmptyState"
import { PageLayout } from "@/components/layout/PageLayout"
import { Reveal } from "@/components/motion/Reveal"
import { INDEX_WEIGHT_LABEL } from "@/domain/scoring"
import { useViewStore } from "@/store/useViewStore"
import { CompareHeadRow } from "./components/CompareHeadRow"
import { CompareTableCard } from "./components/CompareTableCard"
import { SkillGroupsCompareCard } from "./components/SkillGroupsCompareCard"
import { CompareToolbar } from "./components/CompareToolbar"
import { resolveCompareStudents } from "./lib/compareData"

const COMPARE_NOTES = [
  `Overall = ${INDEX_WEIGHT_LABEL.facilitator} facilitator's individual mark + ${INDEX_WEIGHT_LABEL.index} automatic KPI index, over completed scenarios.`,
  "Attendance is presence at team ceremonies and is not part of any score.",
  "PM score is the mean of P1–P4 criteria across scenarios where the student held a PM role.",
  "Missing values (n/a or pending) mean no evidence yet, not zero.",
]

export function ComparePage() {
  const compareIds = useViewStore((state) => state.compareIds)
  const setView = useViewStore((state) => state.set)
  const students = resolveCompareStudents(compareIds)

  return (
    <PageLayout
      page="compare"
      notes={COMPARE_NOTES}
      toolbar={
        <CompareToolbar students={students} onChange={(nextIds) => setView({ compareIds: nextIds })} />
      }
    >
      {students.length < 2 ? (
        <Reveal index={1}>
          <SectionCard>
            <EmptyState>Choose at least two students to compare.</EmptyState>
          </SectionCard>
        </Reveal>
      ) : (
        <>
          <Reveal index={1}>
            <CompareHeadRow students={students} />
          </Reveal>
          <Reveal index={2}>
            <SkillGroupsCompareCard students={students} />
          </Reveal>
          <Reveal index={3}>
            <CompareTableCard students={students} />
          </Reveal>
        </>
      )}
    </PageLayout>
  )
}
