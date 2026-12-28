import { useMemo } from "react"
import { snapshot } from "@/data"
import { categoryScore } from "@/domain/scoring"
import type { FilterKey, Filters } from "@/types"
import { ChoiceFilter } from "./ChoiceFilter"
import { FILTER_DEFINITIONS, type FilterChangeHandler } from "./filterDefinitions"
import { MultiFilter } from "./MultiFilter"
import { PeriodFilter } from "./PeriodFilter"
import { RangeFilter } from "./RangeFilter"
import { SearchFilter } from "./SearchFilter"

export interface FilterControlProps {
  filterKey: FilterKey
  filters: Filters
  onChange: FilterChangeHandler
  labelId?: string
  className?: string
}

export function FilterControl({ filterKey, filters, onChange, labelId, className }: FilterControlProps) {
  const def = FILTER_DEFINITIONS[filterKey]
  const scoreHistogram = useMemo(() => {
    if (filterKey !== "score") return undefined
    return snapshot.students
      .map((student) => categoryScore(student.groups, student.overall, filters.category))
      .filter((value): value is number => value != null)
  }, [filterKey, filters.category])

  switch (def.kind) {
    case "search":
      return (
        <SearchFilter
          label={def.label}
          value={filters.search}
          placeholder={def.placeholder}
          onChange={(value) => onChange("search", value)}
          className={className}
        />
      )
    case "multi":
      return (
        <MultiFilter
          label={def.label}
          labelId={labelId}
          options={def.options}
          value={def.get(filters)}
          onChange={(value) => def.set(value, onChange)}
        />
      )
    case "choice":
      return (
        <ChoiceFilter
          label={def.label}
          labelId={labelId}
          options={def.options}
          value={def.get(filters)}
          onChange={(value) => def.set(value, onChange)}
        />
      )
    case "range":
      return (
        <RangeFilter
          label={def.label}
          labelId={labelId}
          min={def.min}
          max={def.max}
          unit={def.unit}
          histogramData={scoreHistogram}
          value={def.get(filters)}
          onChange={(value) => def.set(value, onChange)}
        />
      )
    case "period":
      return (
        <PeriodFilter
          label={def.label}
          labelId={labelId}
          from={filters.from}
          to={filters.to}
          onFromChange={(value) => onChange("from", value)}
          onToChange={(value) => onChange("to", value)}
        />
      )
  }
}
