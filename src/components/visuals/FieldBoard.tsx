import { LayoutGroup } from "motion/react"
import { FieldChip } from "./FieldChip"

export interface FieldWell {
  id: string
  label: string
  hint: string
  fields: string[]
}

export interface FieldBoardProps {
  wells: FieldWell[]
  unused: string[]
  onPlace: (field: string, wellId: string) => void
  /** press on an unused field: the page decides where it goes */
  onAdd: (field: string) => void
  onRemove: (field: string) => void
}

const TRAY = "tray"

/** Wells for rows and columns and a tray of unused fields. Drag fields, or press them. */
export function FieldBoard({ wells, unused, onPlace, onAdd, onRemove }: FieldBoardProps) {
  const handleDrop = (field: string, wellId: string | null) => {
    if (wellId === TRAY) onRemove(field)
    else if (wellId) onPlace(field, wellId)
  }

  return (
    <LayoutGroup>
      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {wells.map((well) => (
            <div
              key={well.id}
              data-well={well.id}
              className="flex min-h-14 items-center gap-3 rounded-lg bg-muted px-3 py-2"
            >
              <span className="w-16 shrink-0 text-sm font-medium text-muted-foreground">{well.label}</span>
              <div className="flex flex-wrap items-center gap-2">
                {well.fields.map((field) => (
                  <FieldChip
                    key={field}
                    field={field}
                    placed
                    onDrop={(wellId) => handleDrop(field, wellId)}
                    onRemove={() => onRemove(field)}
                  />
                ))}
                {well.fields.length === 0 && (
                  <span className="text-sm text-muted-foreground">{well.hint}</span>
                )}
              </div>
            </div>
          ))}
        </div>
        <div data-well={TRAY} className="flex min-h-8 flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Fields</span>
          {unused.map((field) => (
            <FieldChip
              key={field}
              field={field}
              placed={false}
              onDrop={(wellId) => handleDrop(field, wellId)}
              onPress={() => onAdd(field)}
            />
          ))}
        </div>
      </div>
    </LayoutGroup>
  )
}
