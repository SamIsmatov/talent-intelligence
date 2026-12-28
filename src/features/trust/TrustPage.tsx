import { PageLayout } from "@/components/layout/PageLayout"
import { Reveal } from "@/components/motion/Reveal"
import { snapshot } from "@/data"
import { filterView } from "@/domain/filters"
import { usePageFilters } from "@/store/usePageFilters"
import { TrustDetailsCard } from "./components/TrustDetailsCard"
import { TrustKpiGrid } from "./components/TrustKpiGrid"
import { checkRuns, findStudentGaps, formatTrustFilterSummary, TRUST_NOTES, trustTotals } from "./lib/trust"

export function TrustPage() {
  const { filters } = usePageFilters("trust")
  const { students, runs } = filterView(filters)
  const { kpis, badSourceCount } = trustTotals(students, runs)
  const gaps = findStudentGaps(students, runs)
  const runChecks = checkRuns(students, runs)
  const filterSummary = formatTrustFilterSummary(
    students.length,
    snapshot.students.length,
    runs.length,
    snapshot.runs.length,
  )

  return (
    <PageLayout page="trust" filterSummary={filterSummary} notes={TRUST_NOTES}>
      <Reveal index={0}>
        <TrustKpiGrid items={kpis} />
      </Reveal>
      <Reveal index={1}>
        <TrustDetailsCard
          gaps={gaps}
          runs={runChecks}
          sources={snapshot.sources}
          badSourceCount={badSourceCount}
        />
      </Reveal>
    </PageLayout>
  )
}
