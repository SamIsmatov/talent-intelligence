import { SegmentedControl } from "@/components/data-display/SegmentedControl"
import type { FilterOption } from "./filterDefinitions"

export interface ChoiceFilterProps {
  label: string
  labelId?: string
  options: FilterOption[]
  value: string
  onChange: (value: string) => void
}

export function ChoiceFilter({ label, labelId, options, value, onChange }: ChoiceFilterProps) {
  return (
    <div className="w-fit max-w-full rounded-lg bg-muted p-1">
      <SegmentedControl
        label={label}
        labelledBy={labelId}
        options={options}
        value={value}
        onChange={onChange}
      />
    </div>
  )
}
