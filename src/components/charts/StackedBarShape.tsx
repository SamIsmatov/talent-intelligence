import { Rectangle, type BarShapeProps } from "recharts"
import { getStackedSegmentLayout, isValidBarRect, type SeriesItem } from "./barHelpers"

export interface StackedBarShapeProps extends BarShapeProps {
  seriesKey: string
  series: readonly SeriesItem[]
  isHorizontal: boolean
}

export function StackedBarShape({
  x,
  y,
  width,
  height: barHeight,
  fill,
  payload,
  seriesKey,
  series,
  isHorizontal,
}: StackedBarShapeProps) {
  if (!isValidBarRect(x, y, width, barHeight)) return null
  const { isFirst, radius } = getStackedSegmentLayout(payload, seriesKey, series, isHorizontal)
  const canSeparate = !isFirst && (isHorizontal ? width > 2 : barHeight > 2)

  return (
    <g>
      <Rectangle x={x} y={y} width={width} height={barHeight} fill={fill} radius={radius} />
      {canSeparate ? (
        <line
          x1={x}
          x2={isHorizontal ? x : x + width}
          y1={isHorizontal ? y : y + barHeight}
          y2={y + barHeight}
          stroke="var(--card)"
          strokeWidth={2}
        />
      ) : null}
    </g>
  )
}
