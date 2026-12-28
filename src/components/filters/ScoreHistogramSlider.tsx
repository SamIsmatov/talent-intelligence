import { useMemo } from "react"
import { motion } from "motion/react"
import { cn } from "@/lib/utils"
import { HistogramThumb } from "./HistogramThumb"
import { ScoreHistogramBars } from "./ScoreHistogramBars"
import { buildHistogram } from "./histogramUtils"
import { useScoreHistogram } from "./useScoreHistogram"

export interface ScoreHistogramSliderProps {
  label: string
  data: readonly number[]
  value: [number, number]
  onValueChange: (value: [number, number]) => void
  min?: number
  max?: number
  step?: number
  bins?: number
  disabled?: boolean
}

export function ScoreHistogramSlider({
  label,
  data,
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  bins = 20,
  disabled = false,
}: ScoreHistogramSliderProps) {
  const counts = useMemo(() => buildHistogram(data, min, max, bins), [data, min, max, bins])
  const tallest = Math.max(1, ...counts)
  const thumbNames = [`${label}, minimum`, `${label}, maximum`]

  const {
    reduced,
    trackRef,
    thumbsRef,
    clipPath,
    thumbs,
    dragging,
    lastActive,
    lowOf,
    highOf,
    onPointerDown,
    onPointerMove,
    onPointerEnd,
    onKeyDown,
  } = useScoreHistogram({ min, max, step, bins, value, onValueChange, disabled })

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onLostPointerCapture={onPointerEnd}
      onMouseDown={(event) => event.preventDefault()}
      className={cn(
        "relative grid w-full touch-pan-y select-none",
        dragging !== null ? "cursor-grabbing" : "cursor-pointer",
        disabled && "opacity-50",
      )}
    >
      <ScoreHistogramBars counts={counts} tallest={tallest} clipPath={clipPath} />
      <div className="relative h-6">
        <div
          ref={trackRef}
          className="absolute inset-x-2 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-field-strong"
        >
          <motion.div className="absolute inset-0 rounded-full bg-primary" style={{ clipPath }} />
        </div>
        <div ref={thumbsRef} className="pointer-events-none absolute inset-y-0 inset-x-2">
          {value.map((item, index) => (
            <HistogramThumb
              key={index}
              index={index}
              shown={thumbs[index].shown}
              value={item}
              low={lowOf(index, value)}
              high={highOf(index, value)}
              label={thumbNames[index]}
              active={lastActive === index}
              lifted={dragging === index}
              disabled={disabled}
              reduced={reduced}
              onKeyDown={(event) => onKeyDown(index, event)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
