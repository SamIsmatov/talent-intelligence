import { useState } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { ToggleChip } from "./ToggleChip"
import type { FilterOption } from "./filterDefinitions"

const SEARCH_THRESHOLD = 12

export interface MultiFilterProps {
  label: string
  labelId?: string
  options: FilterOption[]
  value: string[]
  onChange: (value: string[]) => void
}

export function MultiFilter({ label, labelId, options, value, onChange }: MultiFilterProps) {
  const [query, setQuery] = useState("")
  const showSearch = options.length > SEARCH_THRESHOLD
  const normalized = query.trim().toLowerCase()
  const visibleOptions =
    showSearch && normalized
      ? options.filter((option) => option.label.toLowerCase().includes(normalized))
      : options

  const toggleOption = (optionValue: string) => {
    const selected = value.includes(optionValue)
    const next = options
      .map((option) => option.value)
      .filter((item) => (item === optionValue ? !selected : value.includes(item)))
    onChange(next)
  }

  return (
    <div className="flex flex-col gap-2">
      {showSearch && (
        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Filter ${label.toLowerCase()}...`}
            aria-label={`Filter ${label}`}
            autoComplete="off"
            className="h-8 pl-8 text-sm"
          />
        </div>
      )}
      <div
        role="group"
        aria-label={labelId ? undefined : label}
        aria-labelledby={labelId}
        className="flex flex-wrap gap-1.5"
      >
        {visibleOptions.length === 0 ? (
          <span className="text-sm text-muted-foreground">No matching options</span>
        ) : (
          visibleOptions.map((option) => (
            <ToggleChip
              key={option.value}
              label={option.label}
              count={option.count}
              selected={value.includes(option.value)}
              onToggle={() => toggleOption(option.value)}
            />
          ))
        )}
      </div>
    </div>
  )
}
