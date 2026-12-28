import { useId } from "react"
import { Input } from "@/components/ui/input"

export interface RangeBoundInputProps {
  groupLabel: string
  boundLabel: "Min" | "Max"
  min: number
  max: number
  unit?: string
  value: string
  onChange: (raw: string) => void
  onCommit: () => void
}

export function RangeBoundInput({
  groupLabel,
  boundLabel,
  min,
  max,
  unit,
  value,
  onChange,
  onCommit,
}: RangeBoundInputProps) {
  const inputId = useId()

  return (
    <div className="flex items-center gap-1.5">
      <label htmlFor={inputId} className="text-xs text-muted-foreground">
        <span className="sr-only">{groupLabel} </span>
        {boundLabel}
      </label>
      <Input
        id={inputId}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onCommit}
        onKeyDown={(event) => {
          if (event.key === "Enter") onCommit()
        }}
        className="h-7 w-16 text-center text-sm tabular-nums"
      />
      {unit && <span className="text-xs text-muted-foreground">{unit}</span>}
    </div>
  )
}
