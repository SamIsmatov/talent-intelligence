import { useId, useRef } from "react"
import { ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { isFilterSet } from "@/domain/filters"
import { TONE_CLASSES } from "@/lib/tones"
import { cn } from "@/lib/utils"
import type { FilterKey, Filters } from "@/types"
import { FilterControl } from "./FilterControl"
import { FilterField } from "./FilterField"
import { FILTER_DEFINITIONS, type FilterChangeHandler } from "./filterDefinitions"
import { formatQuickButtonText } from "./filterFormat"

export interface QuickFilterButtonProps {
  filterKey: FilterKey
  filters: Filters
  onChange: FilterChangeHandler
  onResetKey: (key: FilterKey) => void
}

export function QuickFilterButton({ filterKey, filters, onChange, onResetKey }: QuickFilterButtonProps) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const labelId = useId()
  const def = FILTER_DEFINITIONS[filterKey]
  const active = isFilterSet(filterKey, filters)
  const buttonText = formatQuickButtonText(filterKey, filters)

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            ref={triggerRef}
            type="button"
            variant="outline"
            className={cn(
              "h-8 max-w-56 gap-1.5 px-2.5 active:scale-98",
              active && cn(TONE_CLASSES.info.soft, "hover:bg-info-soft/80"),
            )}
          />
        }
      >
        <span className="truncate">{buttonText}</span>
        <ChevronDown className="size-3.5 shrink-0 opacity-70" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label={def.label}
        className="filter-popover w-88 max-w-full gap-3 p-3"
        finalFocus={triggerRef}
      >
        <FilterField
          label={def.label}
          labelId={labelId}
          onReset={active ? () => onResetKey(filterKey) : undefined}
        >
          <FilterControl filterKey={filterKey} filters={filters} onChange={onChange} labelId={labelId} />
        </FilterField>
      </PopoverContent>
    </Popover>
  )
}
