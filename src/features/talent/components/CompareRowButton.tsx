import { Check, Scale } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toggleCompareStudent } from "@/features/talent/lib/talentData"
import { useViewStore } from "@/store/useViewStore"
import type { Student } from "@/types"

export interface CompareRowButtonProps {
  student: Student
}

export function CompareRowButton({ student }: CompareRowButtonProps) {
  const compareIds = useViewStore((state) => state.compareIds)
  const setView = useViewStore((state) => state.set)
  const chosenIds = compareIds ?? []
  const selected = chosenIds.includes(student.id)
  const disabled = !selected && chosenIds.length >= 4

  return (
    <Button
      type="button"
      variant={selected ? "default" : "ghost"}
      size="icon-xs"
      aria-pressed={selected}
      aria-label={`Compare ${student.name}`}
      title={
        selected ? "Remove from comparison" : disabled ? "Compare list is full (max 4)" : "Add to comparison"
      }
      disabled={disabled}
      onClick={() => setView({ compareIds: toggleCompareStudent(compareIds, student.id) })}
    >
      {selected ? <Check aria-hidden="true" /> : <Scale aria-hidden="true" />}
    </Button>
  )
}
