import {
  Rectangle,
  useXAxisInverseScale,
  useXAxisScale,
  useYAxisInverseScale,
  useYAxisScale,
  type BarShapeProps,
} from "recharts"
import { formatAnimatedBarValue, isValidBarRect, readCategoryValue, useCategoryBarMeta } from "./barHelpers"
import { BarValueLabel } from "./BarValueLabel"

export function CategoryBarShape({ x, y, width, height: barHeight, fill, payload }: BarShapeProps) {
  const { barRadius, isHorizontal, unit, reduced } = useCategoryBarMeta()
  const xScale = useXAxisScale()
  const yScale = useYAxisScale()
  const xInverse = useXAxisInverseScale()
  const yInverse = useYAxisInverseScale()

  const targetValue = readCategoryValue(payload)
  if (targetValue == null) return null

  const rectValid = isValidBarRect(x, y, width, barHeight)
  const shownText = formatAnimatedBarValue({
    targetValue,
    isHorizontal,
    x,
    y,
    width,
    reduced,
    unit,
    xScale,
    yScale,
    xInverse,
    yInverse,
  })

  return (
    <g>
      {rectValid && <Rectangle x={x} y={y} width={width} height={barHeight} fill={fill} radius={barRadius} />}
      <BarValueLabel
        value={shownText}
        viewBox={{
          x: Number.isFinite(x) ? x : 0,
          y: Number.isFinite(y) ? y : 0,
          width: Number.isFinite(width) ? Math.max(0, width) : 0,
          height: Number.isFinite(barHeight) ? Math.max(0, barHeight) : 0,
        }}
        position={isHorizontal ? "right" : "top"}
      />
    </g>
  )
}
