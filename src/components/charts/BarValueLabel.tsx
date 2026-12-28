import type { Props as LabelProps } from "recharts/types/component/Label"

export interface BarValueLabelProps {
  value?: LabelProps["value"]
  viewBox?: LabelProps["viewBox"]
  position?: LabelProps["position"]
}

export function BarValueLabel({ value, viewBox, position }: BarValueLabelProps) {
  if (value == null || viewBox == null || !("x" in viewBox) || !("y" in viewBox)) return null
  const text = String(value)
  if (!text) return null
  const { x = 0, y = 0, width = 0, height = 0 } = viewBox
  const isRight = position === "right"
  return (
    <text
      x={isRight ? x + width + 6 : x + width / 2}
      y={isRight ? y + height / 2 : y - 6}
      dy={isRight ? "0.35em" : undefined}
      textAnchor={isRight ? "start" : "middle"}
      fill="var(--heading)"
      fontSize={12}
      fontWeight={600}
      className="tabular-nums"
    >
      {text}
    </text>
  )
}
