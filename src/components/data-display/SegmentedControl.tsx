import { useRef } from "react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import { EdgeHighlight } from "./EdgeHighlight"
import { useEdgeHighlight } from "./useEdgeHighlight"

export interface SegmentedOption<T extends string> {
  value: T
  label: string
}

export interface SegmentedControlProps<T extends string> {
  label: string
  labelledBy?: string
  options: SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
}

export function SegmentedControl<T extends string>({
  label,
  labelledBy,
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  const listRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const activeIndex = options.findIndex((option) => option.value === value)
  const { ready, clipPath } = useEdgeHighlight(listRef, itemRefs, activeIndex, options.length)

  function handleValueChange(nextValues: string[]) {
    const nextValue = nextValues[0]
    if (!nextValue || nextValue === value) return
    const match = options.find((option) => option.value === nextValue)
    if (match) onChange(match.value)
  }

  return (
    <ToggleGroup
      ref={listRef}
      value={[value]}
      onValueChange={handleValueChange}
      spacing={1}
      aria-label={labelledBy ? undefined : label}
      aria-labelledby={labelledBy}
      className="relative w-fit max-w-full flex-wrap rounded-lg bg-field p-1"
    >
      <EdgeHighlight ready={ready} clipPath={clipPath} />
      {options.map((option, index) => (
        <ToggleGroupItem
          key={option.value}
          ref={(node) => {
            itemRefs.current[index] = node
          }}
          value={option.value}
          size="sm"
          className={cn(
            "relative z-10 h-6.5 min-h-0 cursor-pointer rounded-md px-2.5 text-sm font-medium text-muted-foreground hover:bg-transparent hover:text-foreground aria-pressed:text-heading aria-pressed:hover:text-heading",
            !ready && "aria-pressed:bg-card aria-pressed:hover:bg-card",
          )}
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
