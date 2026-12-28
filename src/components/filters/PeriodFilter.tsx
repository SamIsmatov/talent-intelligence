import { SNAPSHOT_TIME } from "@/domain/time"
import { ToggleChip } from "./ToggleChip"
import { getPeriodPresets } from "./dateUtils"
import { PeriodDateButton } from "./PeriodDateButton"

export interface PeriodFilterProps {
  label: string
  labelId?: string
  from: string
  to: string
  onFromChange: (value: string) => void
  onToChange: (value: string) => void
}

export function PeriodFilter({ label, labelId, from, to, onFromChange, onToChange }: PeriodFilterProps) {
  const presets = getPeriodPresets(SNAPSHOT_TIME)

  return (
    <div
      role="group"
      aria-label={labelId ? undefined : label}
      aria-labelledby={labelId}
      className="flex flex-col gap-2"
    >
      <div className="grid grid-cols-2 gap-2">
        <PeriodDateButton
          label="From"
          accessibleLabel={`${label} from`}
          value={from}
          max={to || undefined}
          onChange={onFromChange}
        />
        <PeriodDateButton
          label="To"
          accessibleLabel={`${label} to`}
          value={to}
          min={from || undefined}
          onChange={onToChange}
        />
      </div>
      <div role="group" aria-label={`${label} quick choices`} className="flex flex-wrap gap-1.5">
        {presets.map((preset) => {
          const active = from === preset.from && to === preset.to
          return (
            <ToggleChip
              key={preset.label}
              label={preset.label}
              selected={active}
              onToggle={() => {
                if (active) {
                  onFromChange("")
                  onToChange("")
                } else {
                  onFromChange(preset.from)
                  onToChange(preset.to)
                }
              }}
            />
          )
        })}
      </div>
    </div>
  )
}
