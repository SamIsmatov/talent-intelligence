import { Combobox } from "@base-ui/react/combobox"
import { Check, ChevronDown, Plus, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Student } from "@/types"
import { StudentAvatar } from "./StudentAvatar"

export interface StudentPickerProps {
  label: string
  students: Student[]
  /** null shows an "add" button */
  value: Student | null
  onChange: (student: Student) => void
}

/** Button that opens a searchable list of students. */
export function StudentPicker({ label, students, value, onChange }: StudentPickerProps) {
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
            <Plus aria-hidden="true" className="text-muted-foreground" />
            <span className="truncate">{label}</span>
          </>
        )}
      </Combobox.Trigger>
      <Combobox.Portal>
        <Combobox.Positioner align="start" sideOffset={4} className="isolate z-50">
          <Combobox.Popup
            aria-label={label}
            className="flex w-72 max-w-(--available-width) origin-(--transform-origin) flex-col gap-1 rounded-lg bg-popover p-1 text-sm text-popover-foreground shadow-md outline-hidden duration-150 data-open:animate-in data-open:zoom-in-95 data-open:slide-in-from-top-2 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
          >
            <div className="flex h-9 items-center gap-2 rounded-md bg-field px-2.5">
              <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              <Combobox.Input
                placeholder="Search…"
                aria-label="Search students"
                className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
              />
            </div>
            <Combobox.Empty className="px-2.5 py-2 text-muted-foreground empty:hidden">
              No match
            </Combobox.Empty>
            <Combobox.List className="max-h-72 overflow-y-auto overscroll-contain">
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
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}
