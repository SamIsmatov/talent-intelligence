import { Combobox } from "@base-ui/react/combobox"
import { Check, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { SearchPopup } from "./SearchPopup"

export interface PickerOption {
  value: string
  label: string
  hint?: string
}

export interface PickerGroup {
  value: string
  items: PickerOption[]
}

export interface MultiPickerProps {
  label: string
  groups: PickerGroup[]
  /** empty means everything */
  value: string[]
  onChange: (value: string[]) => void
}

/** Button that opens a searchable list where several options can be ticked. */
export function MultiPicker({ label, groups, value, onChange }: MultiPickerProps) {
  const selected = groups.flatMap((group) => group.items).filter((option) => value.includes(option.value))
  const summary =
    selected.length === 0 ? "All" : selected.length === 1 ? selected[0].label : `${selected.length} selected`

  return (
    <Combobox.Root
      multiple
      items={groups}
      value={selected}
      onValueChange={(options: PickerOption[]) => onChange(options.map((option) => option.value))}
      itemToStringLabel={(option: PickerOption) => option.label}
      isItemEqualToValue={(first: PickerOption, second: PickerOption) => first.value === second.value}
      autoHighlight
    >
      <Combobox.Trigger
        aria-label={`${label}: ${summary}`}
        render={
          <Button
            variant="outline"
            className={cn("max-w-60 gap-1.5 px-2.5", selected.length > 0 && "bg-info-soft text-info-text")}
          />
        }
      >
        <span className="truncate">
          {label}: {summary}
        </span>
        <ChevronDown aria-hidden="true" className="opacity-70" />
      </Combobox.Trigger>
      <SearchPopup
        label={label}
        align="end"
        footer={
          selected.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="justify-start text-info-text"
              onClick={() => onChange([])}
            >
              Clear
            </Button>
          )
        }
      >
        <Combobox.List className="max-h-80 min-h-0 overflow-y-auto overscroll-contain">
          {(group: PickerGroup) => (
            <Combobox.Group key={group.value} items={group.items}>
              <Combobox.GroupLabel className="px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground">
                {group.value}
              </Combobox.GroupLabel>
              <Combobox.Collection>
                {(option: PickerOption) => (
                  <Combobox.Item
                    key={option.value}
                    value={option}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 outline-none select-none data-highlighted:bg-muted"
                  >
                    <span
                      className={cn(
                        "grid size-4 shrink-0 place-items-center rounded-sm text-primary-foreground transition-colors",
                        value.includes(option.value) ? "bg-primary" : "bg-field-strong",
                      )}
                    >
                      <Combobox.ItemIndicator>
                        <Check aria-hidden="true" className="size-3" />
                      </Combobox.ItemIndicator>
                    </span>
                    <span className="min-w-0 flex-1 truncate">{option.label}</span>
                    {option.hint && <span className="text-xs text-muted-foreground">{option.hint}</span>}
                  </Combobox.Item>
                )}
              </Combobox.Collection>
            </Combobox.Group>
          )}
        </Combobox.List>
      </SearchPopup>
    </Combobox.Root>
  )
}
