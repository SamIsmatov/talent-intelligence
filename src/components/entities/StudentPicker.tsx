import { Combobox } from "@base-ui/react/combobox"
import { Check, ChevronDown, type LucideIcon, Plus } from "lucide-react"
import { SearchPopup } from "@/components/data-display/SearchPopup"
import { Button } from "@/components/ui/button"
import type { Student } from "@/types"
import { StudentAvatar } from "./StudentAvatar"

export interface StudentPickerProps {
  label: string
  students: Student[]
  /** null shows the label with an icon */
  value: Student | null
  icon?: LucideIcon
  onChange: (student: Student) => void
}

/** Button that opens a searchable list of students. */
export function StudentPicker({ label, students, value, icon: Icon = Plus, onChange }: StudentPickerProps) {
  return (
    <Combobox.Root
      items={students}
      value={value}
      onValueChange={(student: Student | null) => student && onChange(student)}
      itemToStringLabel={(student: Student) => student.name}
      isItemEqualToValue={(first: Student, second: Student) => first.id === second.id}
      autoHighlight
    >
      <Combobox.Trigger
        aria-label={value ? `${label}: ${value.name}` : label}
        render={<Button variant="outline" className="min-w-0 max-w-full justify-start gap-2 px-2.5" />}
      >
        {value ? (
          <>
            <span className="truncate">{value.name}</span>
            <ChevronDown aria-hidden="true" className="ml-auto text-muted-foreground" />
          </>
        ) : (
          <>
            <Icon aria-hidden="true" className="text-muted-foreground" />
            <span className="truncate">{label}</span>
          </>
        )}
      </Combobox.Trigger>
      <SearchPopup label={label}>
        <Combobox.List className="max-h-80 min-h-0 overflow-y-auto overscroll-contain">
          {(student: Student) => (
            <Combobox.Item
              key={student.id}
              value={student}
              className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 outline-none select-none data-highlighted:bg-muted"
            >
              <StudentAvatar name={student.name} size="xs" />
              <span className="min-w-0 flex-1 truncate">{student.name}</span>
              <span className="text-xs text-muted-foreground">{student.currentTeam}</span>
              <Combobox.ItemIndicator className="text-primary">
                <Check aria-hidden="true" className="size-4" />
              </Combobox.ItemIndicator>
            </Combobox.Item>
          )}
        </Combobox.List>
      </SearchPopup>
    </Combobox.Root>
  )
}
