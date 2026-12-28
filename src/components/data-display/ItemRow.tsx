import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { useSurface } from "./surface"

export interface ItemRowProps {
  title: ReactNode
  detail?: ReactNode
  trailing?: ReactNode
}

export function ItemRow({ title, detail, trailing }: ItemRowProps) {
  const surface = useSurface()

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2 rounded-lg px-2 py-2 transition-colors",
        surface === "muted" ? "hover:bg-field" : "hover:bg-muted",
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="text-base text-foreground">{title}</div>
        {detail != null && <div className="mt-0.5 text-xs text-muted-foreground">{detail}</div>}
      </div>
      {trailing != null && <div className="shrink-0">{trailing}</div>}
    </div>
  )
}
