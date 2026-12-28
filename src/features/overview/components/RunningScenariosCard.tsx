import { SectionCard } from "@/components/cards/SectionCard"
import { EmptyState } from "@/components/data-display/EmptyState"
import { TeamLink } from "@/components/entities/TeamLink"
import { MotionList } from "@/components/motion/MotionList"
import { ScheduleRow } from "@/components/visuals/ScheduleRow"
import { runTitle } from "@/domain/runs"
import { formatRunningScenarioNote, type RunningScenarioRow } from "../lib/overview"

export interface RunningScenariosCardProps {
  rows: RunningScenarioRow[]
}

export function RunningScenariosCard({ rows }: RunningScenariosCardProps) {
  return (
    <SectionCard title="Running scenarios" info="The bar is work done. The mark is time used.">
      {rows.length === 0 ? (
        <EmptyState>No scenario is running in this view.</EmptyState>
      ) : (
        <MotionList
          items={rows}
          itemKey={(row: RunningScenarioRow) => row.run.code}
          as="div"
          className="flex flex-col gap-3"
          render={({ run, schedule }: RunningScenarioRow) => (
            <ScheduleRow
              label={
                <>
                  {runTitle(run.code)} · <TeamLink code={run.teamCode} />
                </>
              }
              schedule={schedule}
              note={formatRunningScenarioNote(run, schedule)}
            />
          )}
        />
      )}
    </SectionCard>
  )
}
