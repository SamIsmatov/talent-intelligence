import { useId, type RefObject } from "react"
import { motion } from "motion/react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { PAGE_FILTERS } from "@/config/pageFilters"
import { PAGE_INFO } from "@/config/sections"
import { InfoTip } from "@/components/data-display/InfoTip"
import { isFilterSet } from "@/domain/filters"
import { EASE, staggerDelay } from "@/lib/motion"
import type { FilterKey, Filters, PageKey } from "@/types"
import { FilterControl } from "./FilterControl"
import { FilterField } from "./FilterField"
import { RollingSummary } from "./RollingSummary"
import { FILTER_DEFINITIONS, FILTER_GROUPS, type FilterChangeHandler } from "./filterDefinitions"
import { formatShowSummary } from "./filterFormat"

export interface FilterPanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  page: PageKey
  filters: Filters
  summary?: string
  activeCount: number
  onChange: FilterChangeHandler
  onResetKey: (key: FilterKey) => void
  onResetAll: () => void
  returnFocusRef: RefObject<HTMLButtonElement | null>
}

export function FilterPanel({
  open,
  onOpenChange,
  page,
  filters,
  summary,
  activeCount,
  onChange,
  onResetKey,
  onResetAll,
  returnFocusRef,
}: FilterPanelProps) {
  const baseId = useId()
  const panelKeys = PAGE_FILTERS[page].all.filter((key) => FILTER_DEFINITIONS[key].kind !== "search")
  const hasStudentContext = panelKeys.some(
    (key) => FILTER_DEFINITIONS[key].group === "Students" || FILTER_DEFINITIONS[key].group === "Scores",
  )

  const groups = FILTER_GROUPS.map((group) => ({
    group,
    keys: panelKeys.filter((key) => FILTER_DEFINITIONS[key].group === group),
  })).filter((entry) => entry.keys.length > 0)

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        finalFocus={returnFocusRef}
        className="flex w-full! max-w-full! flex-col gap-0 p-0 sm:w-104! sm:max-w-104!"
      >
        <SheetHeader className="shrink-0 px-4 pt-4 pb-3">
          <SheetTitle className="text-xl font-semibold text-heading">Filters</SheetTitle>
          <SheetDescription>{PAGE_INFO[page].title}</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
          <div className="flex flex-col gap-6">
            {groups.map(({ group, keys }, index) => {
              const headingId = `${baseId}-${group}`
              return (
                <motion.section
                  key={group}
                  aria-labelledby={headingId}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.28,
                    ease: EASE.enter,
                    delay: staggerDelay(index, groups.length),
                  }}
                  className="flex flex-col gap-3"
                >
                  <div className="flex items-center gap-1">
                    <h3 id={headingId} className="text-sm font-semibold text-heading">
                      {group}
                    </h3>
                    {group === "Scenarios" && hasStudentContext && (
                      <InfoTip label="About scenario filters">
                        Shows students who were in a matching scenario. Their scores stay the same.
                      </InfoTip>
                    )}
                  </div>
                  <div className="flex flex-col gap-4">
                    {keys.map((key) => {
                      const labelId = `${baseId}-${key}`
                      const active = isFilterSet(key, filters)
                      return (
                        <FilterField
                          key={key}
                          label={FILTER_DEFINITIONS[key].label}
                          labelId={labelId}
                          onReset={active ? () => onResetKey(key) : undefined}
                        >
                          <FilterControl
                            filterKey={key}
                            filters={filters}
                            onChange={onChange}
                            labelId={labelId}
                          />
                        </FilterField>
                      )
                    })}
                  </div>
                </motion.section>
              )
            })}
          </div>
        </div>
        <SheetFooter className="shrink-0 flex-row items-center justify-between gap-2 bg-muted px-4 py-3">
          <Button
            type="button"
            variant="ghost"
            onClick={onResetAll}
            disabled={activeCount === 0}
            className="active:scale-98"
          >
            Clear all
          </Button>
          <Button type="button" onClick={() => onOpenChange(false)} className="active:scale-98">
            <RollingSummary text={formatShowSummary(summary)} />
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
