import { useEffect } from "react"
import { usePlotArea } from "recharts"

export interface PlotSizeReporterProps {
  isHorizontal: boolean
  onSize: (size: number) => void
}

/** Reports the measured plot length along the category axis to keep bar sizing proportional. */
export function PlotSizeReporter({ isHorizontal, onSize }: PlotSizeReporterProps) {
  const plotArea = usePlotArea()
  const size = plotArea ? Math.floor(isHorizontal ? plotArea.height : plotArea.width) : 0

  useEffect(() => {
    if (size > 0) onSize(size)
  }, [size, onSize])

  return null
}
