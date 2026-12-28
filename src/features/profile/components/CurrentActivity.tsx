import { FactGrid } from "@/components/data-display/FactGrid"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { runTitle } from "@/domain/runs"
import type { Student } from "@/types"

export interface CurrentActivityProps {
  student: Student
}

export function CurrentActivity({ student }: CurrentActivityProps) {
  const { current } = student

  if (!current.runCode) {
    return <NotAvailable>Not in a running scenario.</NotAvailable>
  }

  return (
    <FactGrid
      columns={4}
      facts={[
        { label: "current scenario", value: runTitle(current.runCode) },
        { label: "cards done", value: `${current.cardsDone ?? 0} / ${current.cardsTotal ?? 0}` },
        { label: "in progress", value: current.cardsInProgress ?? 0 },
        { label: "open alerts", value: current.openAlerts ?? 0 },
      ]}
    />
  )
}
