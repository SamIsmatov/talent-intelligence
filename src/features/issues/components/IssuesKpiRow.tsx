import { KpiCard } from "@/components/cards/KpiCard"
import { AnimatedNumber } from "@/components/motion/AnimatedNumber"
import { Reveal } from "@/components/motion/Reveal"
import type { IssuesSummary } from "../lib/issues"

export interface IssuesKpiRowProps {
  summary: IssuesSummary
  isFiltered: boolean
}

export function IssuesKpiRow({ summary, isFiltered }: IssuesKpiRowProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <Reveal index={0} className="h-full min-w-0">
        <KpiCard
          label="Blockers"
          value={<AnimatedNumber value={summary.blockers} />}
          total={isFiltered ? summary.allBlockers : undefined}
          tone={summary.blockers > 0 ? "danger" : "neutral"}
          info="They stop a completion or a decision until fixed."
        />
      </Reveal>
      <Reveal index={1} className="h-full min-w-0">
        <KpiCard
          label="Warnings"
          value={<AnimatedNumber value={summary.warnings} />}
          total={isFiltered ? summary.allWarnings : undefined}
          tone={summary.warnings > 0 ? "warning" : "neutral"}
          info="They need follow-up but block nothing."
        />
      </Reveal>
      <Reveal index={2} className="h-full min-w-0">
        <KpiCard
          label="Students affected"
          value={<AnimatedNumber value={summary.studentsAffected} />}
          total={isFiltered ? summary.allStudentsAffected : undefined}
        />
      </Reveal>
    </div>
  )
}
