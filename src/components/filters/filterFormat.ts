import { SNAPSHOT_TIME } from "@/domain/time"
import { formatDay } from "@/lib/format"
import type { FilterKey, Filters } from "@/types"
import { getPeriodPresets } from "./dateUtils"
import { FILTER_DEFINITIONS, type FilterChangeHandler } from "./filterDefinitions"

const FILTER_PATCH_KEYS: (keyof Filters)[] = [
  "search",
  "teams",
  "projects",
  "levels",
  "statuses",
  "from",
  "to",
  "assessment",
  "facilitatorScore",
  "readiness",
  "activity",
  "roles",
  "experience",
  "passedLevels",
  "nextSteps",
  "marks",
  "category",
  "score",
  "coverage",
  "severities",
  "issueTypes",
  "owners",
]

export function applyFilterPatch(patch: Partial<Filters>, onChange: FilterChangeHandler): void {
  const assign = <K extends keyof Filters>(key: K) => {
    const value = patch[key]
    if (value !== undefined) onChange(key, value)
  }
  for (const key of FILTER_PATCH_KEYS) {
    assign(key)
  }
}

function formatPeriodValue(from: string, to: string): string {
  if (!from && !to) return "All"
  const preset = getPeriodPresets(SNAPSHOT_TIME).find((item) => item.from === from && item.to === to)
  if (preset) return preset.label
  if (from && to) return `${formatDay(from)} – ${formatDay(to)}`
  if (from) return `from ${formatDay(from)}`
  return `until ${formatDay(to)}`
}

export function formatQuickButtonText(key: FilterKey, filters: Filters): string {
  const def = FILTER_DEFINITIONS[key]
  switch (def.kind) {
    case "search":
      return filters.search.trim() ? `${def.label}: ${filters.search.trim()}` : def.label
    case "multi": {
      const selected = def.get(filters)
      if (selected.length === 0) return `${def.label}: All`
      if (selected.length <= 2) {
        const labels = selected.map(
          (value) => def.options.find((option) => option.value === value)?.label ?? value,
        )
        return `${def.label}: ${labels.join(", ")}`
      }
      return `${def.label}: ${selected.length} selected`
    }
    case "choice": {
      const current = def.get(filters)
      const label = def.options.find((option) => option.value === current)?.label ?? current
      return `${def.label}: ${label}`
    }
    case "range": {
      const [min, max] = def.get(filters)
      if (min === def.min && max === def.max) return `${def.label}: All`
      const suffix = def.unit ?? ""
      return `${def.label}: ${min}–${max}${suffix}`
    }
    case "period":
      return `${def.label}: ${formatPeriodValue(filters.from, filters.to)}`
  }
}

export function formatFilterChipText(key: FilterKey, filters: Filters): string {
  const def = FILTER_DEFINITIONS[key]
  switch (def.kind) {
    case "search":
      return `${def.label}: ${filters.search.trim()}`
    case "multi": {
      const selected = def.get(filters)
      const labels = selected.map(
        (value) => def.options.find((option) => option.value === value)?.label ?? value,
      )
      return `${def.label}: ${labels.join(", ")}`
    }
    case "choice": {
      const current = def.get(filters)
      const label = def.options.find((option) => option.value === current)?.label ?? current
      return `${def.label}: ${label}`
    }
    case "range": {
      const [min, max] = def.get(filters)
      const suffix = def.unit ?? ""
      return `${def.label}: ${min}–${max}${suffix}`
    }
    case "period":
      return `${def.label}: ${formatPeriodValue(filters.from, filters.to)}`
  }
}

export function formatShowSummary(summary?: string): string {
  if (!summary) return "Done"
  const compact = summary.replace(/\b(\d+)\s+of\s+\d+\b/g, "$1")
  return `Show ${compact}`
}
