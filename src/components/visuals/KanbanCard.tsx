import type { ReactNode } from "react"
import { GrowBar } from "@/components/motion/GrowBar"
import { Text } from "@/components/text/Text"
import { cn } from "@/lib/utils"

export interface KanbanCardProps {
  title: ReactNode
  children?: ReactNode
  variant?: "default" | "demo"
  progress?: number
}

/** Pipeline item card with optional 0-1 progress bar and demo hatch styling. */
export function KanbanCard({ title, children, variant = "default", progress }: KanbanCardProps) {
  const clamped = progress == null ? null : Math.max(0, Math.min(1, progress))

  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-1.5 rounded-lg p-3",
        variant === "demo" ? "bg-demo-surface" : "bg-card",
      )}
    >
      <Text variant="strong" as="div">
        {title}
      </Text>
      {clamped != null && (
        <div
          role="progressbar"
          aria-label={typeof title === "string" ? `${title} progress` : "Scenario progress"}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(clamped * 100)}
          className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
        >
          <GrowBar percent={clamped * 100} tone="info" className="h-full rounded-full" />
        </div>
      )}
      {children}
    </div>
  )
}
