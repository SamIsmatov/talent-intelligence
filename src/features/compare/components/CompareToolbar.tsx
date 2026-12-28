import { X } from "lucide-react"
import { Toolbar } from "@/components/layout/Toolbar"
import { StudentPicker } from "@/components/entities/StudentPicker"
import { Button } from "@/components/ui/button"
import {
  addCompareStudent,
  availableCandidates,
  MAX_COMPARED,
  removeCompareStudent,
  replaceCompareStudent,
} from "@/features/compare/lib/compareData"
import type { Student } from "@/types"

export interface CompareToolbarProps {
  students: Student[]
  onChange: (nextIds: string[]) => void
}

export function CompareToolbar({ students, onChange }: CompareToolbarProps) {
  const selectedIds = students.map((student) => student.id)

  return (
    <Toolbar>
      {students.map((student, index) => (
        <div key={student.id} className="flex min-w-0 items-center">
          <StudentPicker
            label={`Student ${index + 1}`}
            students={availableCandidates(selectedIds, student.id)}
            value={student}
            onChange={(picked) => onChange(replaceCompareStudent(selectedIds, index, picked.id))}
          />
          {students.length > 2 && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Remove ${student.name}`}
              onClick={() => onChange(removeCompareStudent(selectedIds, index))}
            >
              <X aria-hidden="true" />
            </Button>
          )}
        </div>
      ))}
      {students.length < MAX_COMPARED && (
        <StudentPicker
          key={`add-${students.length}`}
          label="Add student"
          students={availableCandidates(selectedIds)}
          value={null}
          onChange={(picked) => onChange(addCompareStudent(selectedIds, picked.id))}
        />
      )}
    </Toolbar>
  )
}
