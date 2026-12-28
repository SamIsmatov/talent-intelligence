import { XAxis, YAxis } from "recharts"
import { VALUE_AXIS_PROPS } from "./chartDefaults"

export interface BarValueAxisProps {
  isHorizontal: boolean
  domain: [number, number | "auto"]
  allowDecimals: boolean
  width: number
  unit?: string
}

export function BarValueAxis({ isHorizontal, domain, allowDecimals, width, unit }: BarValueAxisProps) {
  const tickFormatter = unit ? (val: string | number) => `${val}${unit}` : undefined
  if (isHorizontal) {
    return (
      <XAxis
        type="number"
        domain={domain}
        allowDecimals={allowDecimals}
        tickFormatter={tickFormatter}
        {...VALUE_AXIS_PROPS}
      />
    )
  }
  return (
    <YAxis
      type="number"
      domain={domain}
      allowDecimals={allowDecimals}
      width={width}
      tickFormatter={tickFormatter}
      {...VALUE_AXIS_PROPS}
    />
  )
}
