import { StatusDot } from "@/components/data-display/StatusDot"
import { snapshot } from "@/data"

/** Says whether the numbers are made up, on every page. */
export function SampleMark() {
  return (
    <span
      title={snapshot.isSample ? "Made-up students" : undefined}
      className="inline-flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground"
    >
      <StatusDot tone={snapshot.isSample ? "warning" : "neutral"} />
      {snapshot.isSample ? "Sample data" : snapshot.generatedAt.slice(0, 10)}
    </span>
  )
}
