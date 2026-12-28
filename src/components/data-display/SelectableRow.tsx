import type { ReactNode } from "react"
import { Pressable } from "@/components/motion/Pressable"
import { cn } from "@/lib/utils"
import { useSurface } from "./surface"

export interface SelectableRowProps {
  title: ReactNode
  detail?: ReactNode
  trailing?: ReactNode
  selected: boolean
  onSelect: () => void
}

export function SelectableRow({ title, detail, trailing, selected, onSelect }: SelectableRowProps) {
  const surface = useSurface()
  const hoverClass = surface === "muted" ? "hover:bg-field" : "hover:bg-muted"

  return (
    <Pressable className="w-full">
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className={cn(
          "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-2 text-left transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring focus-visible:outline-none",
          selected ? "bg-accent text-accent-foreground" : cn("text-foreground", hoverClass),
        )}
      >
        <div className="min-w-0 flex-1">
          <div className="text-base font-medium">{title}</div>
          {detail != null && <div className="mt-0.5 text-xs text-muted-foreground">{detail}</div>}
        </div>
        {trailing != null && <div className="shrink-0">{trailing}</div>}
      </button>
    </Pressable>
  )
}
