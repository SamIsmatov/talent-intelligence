import { LevelBadge } from "@/components/badges/LevelBadge"
import { TonePill } from "@/components/badges/TonePill"
import { SectionCard } from "@/components/cards/SectionCard"
import { FactGrid } from "@/components/data-display/FactGrid"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { TeamLink } from "@/components/entities/TeamLink"
import { Text } from "@/components/text/Text"
import { ScheduleRow } from "@/components/visuals/ScheduleRow"
import { runStatusLabel } from "@/domain/runs"
import { schedule } from "@/domain/schedule"
import { formatDay, plural } from "@/lib/format"
import { RUN_STATUS_TONE } from "@/lib/tones"
import type { Run, Student } from "@/types"
import {
  buildRunFacts,
  formatRunStatusLine,
  formatTriggeredGatesNote,
  getScenarioRunDetails,
} from "../lib/scenarioData"
import { ScenarioContributionsSection } from "./ScenarioContributionsSection"
import { ScenarioCriteriaSection } from "./ScenarioCriteriaSection"

export interface ScenarioDetailCardProps {
  run: Run
  students: Student[]
}

export function ScenarioDetailCard({ run, students }: ScenarioDetailCardProps) {
  const { assessment, criteria, triggeredGates, contributions } = getScenarioRunDetails(run.code, students)
  const runSchedule = schedule(run)
  const statusLabel = runStatusLabel(run)
  const missingSummaryText =
    run.status === "completed" ? "No summary written." : "Assessed at the end of the scenario."

  return (
    <SectionCard
      title={
        <>
          {run.project} <LevelBadge level={run.level} />
        </>
      }
      description={
        <>
          <TeamLink code={run.teamCode} /> · {formatDay(run.start)} – {formatDay(run.end)}
        </>
      }
      action={
        <TonePill tone={RUN_STATUS_TONE[statusLabel]} dot>
          {formatRunStatusLine(run)}
        </TonePill>
      }
      info={run.description || undefined}
      scroll
      resetKey={run.code}
    >
      <div className="flex flex-col gap-3">
        <FactGrid facts={buildRunFacts(run)} />
        {runSchedule && (
          <ScheduleRow
            label="Schedule"
            schedule={runSchedule}
            note={
              run.daysLeft != null ? `${runSchedule.note} · ${plural(run.daysLeft, "day")} left` : undefined
            }
          />
        )}
        <Text as="p" variant="body">
          <Text as="span" variant="strong">
            Outcome:
          </Text>{" "}
          {assessment?.summary ? assessment.summary : <NotAvailable>{missingSummaryText}</NotAvailable>}
          {triggeredGates.length > 0 && (
            <>
              {" "}
              <Text as="span" tone="danger">
                {formatTriggeredGatesNote(triggeredGates)}
              </Text>
            </>
          )}
        </Text>
        {criteria.length > 0 && <ScenarioCriteriaSection criteria={criteria} />}
        <ScenarioContributionsSection contributions={contributions} defaultOpen={criteria.length === 0} />
      </div>
    </SectionCard>
  )
}
