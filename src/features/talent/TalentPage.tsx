import { PageLayout } from "@/components/layout/PageLayout"
import { Reveal } from "@/components/motion/Reveal"
import { Text } from "@/components/text/Text"
import { snapshot } from "@/data"
import { filterView } from "@/domain/filters"
import { closestToProficient } from "@/domain/readiness"
import { INDEX_WEIGHT_LABEL } from "@/domain/scoring"
import { RANKED_STUDENTS } from "@/domain/students"
import { usePageFilters } from "@/store/usePageFilters"
import { EvidenceCoverageCard } from "./components/EvidenceCoverageCard"
import { RankingCard } from "./components/RankingCard"
import { ShortlistsCard } from "./components/ShortlistsCard"
import { buildShortlists } from "./lib/shortlists"
import {
  buildEvidenceCoverage,
  buildRankedTalentRows,
  filterEvidenceStudents,
  readinessCounts,
  talentFilterSummary,
} from "./lib/talentData"

export function TalentPage() {
  const { filters } = usePageFilters("talent")
  const { students: filteredStudents } = filterView(filters)
  const evidenceStudents = filterEvidenceStudents(filteredStudents)
  const rankedRows = buildRankedTalentRows(evidenceStudents, filters.category)
  const shortlists = buildShortlists(filteredStudents, evidenceStudents)
  const closest = closestToProficient(filteredStudents, 5)
  const coverageRows = buildEvidenceCoverage(filteredStudents, snapshot.assessments)
  const counts = readinessCounts(filteredStudents)

  const notes = [
    <>
      Readiness rules, checked in order:{" "}
      <Text as="span" variant="strong">
        Proficient
      </Text>{" "}
      score 75+, Technical 70+, Easy, Medium and Hard completed, no blocker ({counts.Proficient});{" "}
      <Text as="span" variant="strong">
        Near Proficient
      </Text>{" "}
      score 65+ with Medium completed, or Proficient held back by one blocker ({counts["Near Proficient"]});{" "}
      <Text as="span" variant="strong">
        In Development
      </Text>{" "}
      assessed, below those bars ({counts["In Development"]});{" "}
      <Text as="span" variant="strong">
        Insufficient Evidence
      </Text>{" "}
      no completed, facilitator-assessed scenario, or under 50% evidence coverage (
      {counts["Insufficient Evidence"]}).
    </>,
    `Overall = ${INDEX_WEIGHT_LABEL.facilitator} facilitator's individual mark + ${INDEX_WEIGHT_LABEL.index} automatic KPI index, over completed scenarios. Until the facilitator marks a student, Overall is the index alone and shows "pending". The team rubric result is not part of any individual score.`,
    "The score range applies to the chosen Score category across the ranking and shortlists.",
    "Problem solving currently rests on one KPI (M5 Blocker transparency) on Easy scenarios; mentor evaluations will strengthen it.",
    "More commits, comments or meetings do not raise a score by themselves; KPIs measure quality and reliability.",
  ]

  return (
    <PageLayout
      page="talent"
      filterSummary={talentFilterSummary(rankedRows.length, RANKED_STUDENTS.length)}
      notes={notes}
      className="fit:grid-cols-[minmax(0,1fr)_320px] 2xl:grid-cols-[minmax(0,1fr)_400px] fit:grid-rows-[minmax(0,1fr)]"
    >
      <Reveal index={0} className="h-full min-h-0">
        <RankingCard rows={rankedRows} category={filters.category} score={filters.score} />
      </Reveal>
      <div className="grid min-h-0 content-start gap-4 *:min-h-0 *:min-w-0 fit:h-full fit:grid-rows-[minmax(0,1fr)_auto] fit:content-stretch">
        <Reveal index={1} className="h-full min-h-0">
          <ShortlistsCard shortlists={shortlists} closest={closest} />
        </Reveal>
        <Reveal index={2}>
          <EvidenceCoverageCard rows={coverageRows} />
        </Reveal>
      </div>
    </PageLayout>
  )
}
