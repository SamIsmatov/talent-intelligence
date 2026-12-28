import type { KeyboardEvent, RefObject } from "react"
import { Check } from "lucide-react"
import { LayoutGroup } from "motion/react"
import { TravelHighlight } from "@/components/motion/TravelHighlight"
import { cn } from "@/lib/utils"
import type { OptionMenuItem } from "./OptionMenu"

export interface OptionMenuListProps<T extends string> {
  menuId: string
  label: string
  options: OptionMenuItem<T>[]
  value: T
  activeIndex: number
  highlightedIndex: number
  optionRefs: RefObject<(HTMLButtonElement | null)[]>
  onSelect: (value: T) => void
  onFocusIndex: (index: number) => void
  onHoverIndex: (index: number | null) => void
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void
}

export function OptionMenuList<T extends string>({
  menuId,
  label,
  options,
  value,
  activeIndex,
  highlightedIndex,
  optionRefs,
  onSelect,
  onFocusIndex,
  onHoverIndex,
  onKeyDown,
}: OptionMenuListProps<T>) {
  return (
    <LayoutGroup id={menuId}>
      <div
        role="listbox"
        aria-label={label}
        onKeyDown={onKeyDown}
        onPointerLeave={() => onHoverIndex(null)}
        className="flex max-h-80 flex-col overflow-y-auto"
      >
        {options.map((option, index) => {
          const selected = option.value === value
          const highlighted = index === highlightedIndex
          return (
            <button
              key={option.value}
              ref={(node) => {
                optionRefs.current[index] = node
              }}
              type="button"
              role="option"
              aria-selected={selected}
              tabIndex={index === activeIndex ? 0 : -1}
              onClick={() => onSelect(option.value)}
              onFocus={() => onFocusIndex(index)}
              onPointerEnter={() => onHoverIndex(index)}
              className={cn(
                "relative flex w-full cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring focus-visible:outline-none",
                selected ? "text-accent-foreground" : "text-foreground",
              )}
            >
              {highlighted && (
                <TravelHighlight
                  id={`${menuId}-highlight`}
                  className={cn("rounded-md", selected ? "bg-accent" : "bg-muted")}
                />
              )}
              <Check
                aria-hidden="true"
                className={cn("relative z-10 mt-0.5 size-4 shrink-0 text-primary", !selected && "opacity-0")}
              />
              <div className="relative z-10 min-w-0 flex-1">
                <div className="text-sm font-medium">{option.label}</div>
                {option.hint != null && <div className="text-xs text-muted-foreground">{option.hint}</div>}
              </div>
              {option.count != null && (
                <span className="relative z-10 mt-0.5 shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
                  {option.count}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </LayoutGroup>
  )
}
