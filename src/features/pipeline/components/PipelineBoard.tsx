import { AnimatedNumber } from "@/components/motion/AnimatedNumber"
import { MotionList } from "@/components/motion/MotionList"
import { KanbanColumn } from "@/components/visuals/KanbanColumn"
import type { LinkedDemoScenario } from "@/domain/demo"
import { RUN_STATUS_ORDER } from "@/domain/runs"
import type { Run, RunStatusLabel } from "@/types"
import { buildColumnItems } from "../lib/pipelineData"
import { DemoKanbanCard } from "./DemoKanbanCard"
import { RunKanbanCard } from "./RunKanbanCard"

export interface PipelineBoardProps {
  runsByStatus: Record<RunStatusLabel, Run[]>
  demoByStatus: Record<RunStatusLabel, LinkedDemoScenario[]>
}

export function PipelineBoard({ runsByStatus, demoByStatus }: PipelineBoardProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:auto-rows-fr md:grid-cols-2 xl:grid-cols-4 fit:h-full fit:min-h-0 fit:grid-cols-4 fit:grid-rows-[minmax(0,1fr)]">
      {RUN_STATUS_ORDER.map((status) => {
        const liveRuns = runsByStatus[status]
        const demoRuns = demoByStatus[status]
        const columnItems = buildColumnItems(liveRuns, demoRuns)
        const count =
          demoRuns.length > 0 ? (
            <>
              <AnimatedNumber value={liveRuns.length} /> + <AnimatedNumber value={demoRuns.length} /> DEMO
            </>
          ) : (
            <AnimatedNumber value={liveRuns.length} />
          )

        return (
          <KanbanColumn key={status} title={status} count={count} isEmpty={columnItems.length === 0}>
            {columnItems.length > 0 && (
              <MotionList
                items={columnItems}
                itemKey={(item) => item.key}
                className="flex flex-col gap-2"
                render={(item) =>
                  item.kind === "run" ? (
                    <RunKanbanCard run={item.run} />
                  ) : (
                    <DemoKanbanCard scenario={item.scenario} />
                  )
                }
              />
            )}
          </KanbanColumn>
        )
      })}
    </div>
  )
}
