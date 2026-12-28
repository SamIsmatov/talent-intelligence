import { XAxis, YAxis } from "recharts"
import { CategoryYTick } from "./CategoryYTick"
import { SHARED_AXIS_PROPS } from "./chartDefaults"

export interface BarCategoryAxisProps {
  isHorizontal: boolean
  dataKey: string
  width: number
  hide?: boolean
}

export function BarCategoryAxis({ isHorizontal, dataKey, width, hide = false }: BarCategoryAxisProps) {
  if (isHorizontal) {
    return (
      <YAxis
        type="category"
        dataKey={dataKey}
        hide={hide}
        width={width}
        {...SHARED_AXIS_PROPS}
        interval={0}
        tick={(p) => (
          <CategoryYTick x={Number(p.x ?? 0)} y={Number(p.y ?? 0)} payload={p.payload} axisWidth={width} />
        )}
      />
    )
  }
  return <XAxis type="category" dataKey={dataKey} hide={hide} {...SHARED_AXIS_PROPS} />
}
