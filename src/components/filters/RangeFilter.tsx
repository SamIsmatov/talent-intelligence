import { useState } from "react"
import { Slider } from "@/components/ui/slider"
import type { ScoreRange } from "@/types"
import { RangeBoundInput } from "./RangeBoundInput"
import { ScoreHistogramSlider } from "./ScoreHistogramSlider"

export interface RangeFilterProps {
  label: string
  labelId?: string
  min: number
  max: number
  unit?: string
  histogramData?: readonly number[]
  value: ScoreRange
  onChange: (value: ScoreRange) => void
}

function clampValue(num: number, min: number, max: number): number {
  return Math.min(Math.max(Math.round(num), min), max)
}

export function RangeFilter({
  label,
  labelId,
  min,
  max,
  unit,
  histogramData,
  value,
  onChange,
}: RangeFilterProps) {
  const [minDraft, setMinDraft] = useState<string | null>(null)
  const [maxDraft, setMaxDraft] = useState<string | null>(null)

  const handleRangeChange = (nextRange: ScoreRange) => {
    setMinDraft(null)
    setMaxDraft(null)
    onChange(nextRange)
  }

  const handleSliderChange = (nextValue: number | readonly number[]) => {
    if (!Array.isArray(nextValue) || nextValue.length < 2) return
    const nextMin = clampValue(Math.min(nextValue[0], nextValue[1]), min, max)
    const nextMax = clampValue(Math.max(nextValue[0], nextValue[1]), min, max)
    handleRangeChange([nextMin, nextMax])
  }

  const handleMinChange = (raw: string) => {
    setMinDraft(raw)
    if (!/^\d+$/.test(raw.trim())) return
    const parsed = Number(raw)
    if (parsed >= min && parsed <= value[1]) onChange([parsed, value[1]])
  }

  const commitMin = () => {
    if (minDraft === null) return
    const parsed = Number(minDraft)
    setMinDraft(null)
    if (!Number.isFinite(parsed) || minDraft.trim() === "") return
    const nextMin = clampValue(parsed, min, max)
    onChange([nextMin, Math.max(nextMin, value[1])])
  }

  const handleMaxChange = (raw: string) => {
    setMaxDraft(raw)
    if (!/^\d+$/.test(raw.trim())) return
    const parsed = Number(raw)
    if (parsed <= max && parsed >= value[0]) onChange([value[0], parsed])
  }

  const commitMax = () => {
    if (maxDraft === null) return
    const parsed = Number(maxDraft)
    setMaxDraft(null)
    if (!Number.isFinite(parsed) || maxDraft.trim() === "") return
    const nextMax = clampValue(parsed, min, max)
    onChange([Math.min(value[0], nextMax), nextMax])
  }

  return (
    <div
      role="group"
      aria-label={labelId ? undefined : label}
      aria-labelledby={labelId}
      className="flex flex-col gap-3"
    >
      {histogramData ? (
        <ScoreHistogramSlider
          label={label}
          data={histogramData}
          min={min}
          max={max}
          value={value}
          onValueChange={handleRangeChange}
        />
      ) : (
        <Slider
          value={value}
          min={min}
          max={max}
          step={1}
          thumbCollisionBehavior="none"
          onValueChange={handleSliderChange}
          aria-label={label}
        />
      )}
      <div className="flex items-center justify-between gap-2">
        <RangeBoundInput
          groupLabel={label}
          boundLabel="Min"
          min={min}
          max={max}
          unit={unit}
          value={minDraft ?? String(value[0])}
          onChange={handleMinChange}
          onCommit={commitMin}
        />
        <RangeBoundInput
          groupLabel={label}
          boundLabel="Max"
          min={min}
          max={max}
          unit={unit}
          value={maxDraft ?? String(value[1])}
          onChange={handleMaxChange}
          onCommit={commitMax}
        />
      </div>
    </div>
  )
}
