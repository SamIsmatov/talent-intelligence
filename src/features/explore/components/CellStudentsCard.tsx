import { ReadinessBadge } from "@/components/badges/ReadinessBadge"
import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { SectionCard } from "@/components/cards/SectionCard"
import { EmptyState } from "@/components/data-display/EmptyState"
import { ItemRow } from "@/components/data-display/ItemRow"
import { StudentLink } from "@/components/entities/StudentLink"
import { MotionList } from "@/components/motion/MotionList"
import { GRAND_TOTAL_KEY, type PivotGridCellItem } from "@/components/visuals/pivotGridModel"
import { formatPivotValue, type PivotMeasure } from "@/domain/pivot"
import { plural } from "@/lib/format"

export interface CellStudentsCardProps {
  item: PivotGridCellItem | null
  measure: PivotMeasure
}

export function CellStudentsCard({ item, measure }: CellStudentsCardProps) {
  if (!item) {
    return (
      <SectionCard title="Who is behind this?">
        <EmptyState>Nobody in this table.</EmptyState>
      </SectionCard>
    )
  }

  const { cell, rowLabel, columnLabel } = item
  return (
    <SectionCard
      title={item.key === GRAND_TOTAL_KEY ? "Everyone in this table" : `${rowLabel} · ${columnLabel}`}
      description={`${measure} ${formatPivotValue(cell.value, measure)} · ${plural(cell.students.length, "student")}`}
      scroll
      resetKey={item.key}
    >
      <MotionList
        items={cell.students}
        itemKey={(student) => student.id}
        render={(student) => (
          <ItemRow
            title={<StudentLink student={student} />}
            detail={<ReadinessBadge readiness={student.readiness} />}
            trailing={<ScoreBadge value={student.overall} digits={1} title="Overall score" />}
          />
        )}
      />
    </SectionCard>
  )
}
