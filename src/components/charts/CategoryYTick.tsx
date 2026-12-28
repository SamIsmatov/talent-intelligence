import { AXIS_TICK_STYLE, truncateLabel } from "./chartDefaults"

export interface CategoryYTickProps {
  x?: number
  y?: number
  payload?: { value?: string | number }
  axisWidth: number
}

export function CategoryYTick({ x = 0, y = 0, payload, axisWidth }: CategoryYTickProps) {
  const label = String(payload?.value ?? "")
  const shown = truncateLabel(label, axisWidth - 6)

  return (
    <text x={x} y={y} dy="0.35em" textAnchor="end" {...AXIS_TICK_STYLE}>
      {shown !== label && <title>{label}</title>}
      {shown}
    </text>
  )
}
