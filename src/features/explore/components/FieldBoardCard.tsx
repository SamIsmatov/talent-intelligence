import { ArrowLeftRight } from "lucide-react"
import { SectionCard } from "@/components/cards/SectionCard"
import { OptionMenu } from "@/components/data-display/OptionMenu"
import { FieldBoard } from "@/components/visuals/FieldBoard"
import { Button } from "@/components/ui/button"
import { PIVOT_FIELDS, PIVOT_MEASURES, type PivotField } from "@/domain/pivot"
import { CUSTOM_VIEW, EXPLORE_VIEWS, matchingView } from "@/features/explore/lib/exploreViews"
import { useExploreStore } from "@/store/useExploreStore"

const isPivotField = (value: string): value is PivotField => PIVOT_FIELDS.some((field) => field === value)

export function FieldBoardCard() {
  const { rows, column, measure, showView, placeField, removeField, swapAxes, setMeasure } = useExploreStore()
  const used: PivotField[] = [...rows, ...(column ? [column] : [])]
  const activeView = matchingView(rows, column, measure)
  const viewOptions = EXPLORE_VIEWS.map(({ id, label }) => ({ value: id, label }))

  const withField = (action: (field: PivotField) => void) => (value: string) => {
    if (isPivotField(value)) action(value)
  }

  return (
    <SectionCard
      title="Build your table"
      info="Drag a field to rows or columns, or press it. Up to two row fields and one column field."
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={swapAxes} disabled={used.length === 0}>
            <ArrowLeftRight className="size-4" aria-hidden="true" />
            Swap
          </Button>
          <OptionMenu
            label="Value"
            options={PIVOT_MEASURES.map((value) => ({ value, label: value }))}
            value={measure}
            onChange={setMeasure}
          />
          <OptionMenu
            label="View"
            options={
              activeView === CUSTOM_VIEW
                ? [{ value: CUSTOM_VIEW, label: "Your own" }, ...viewOptions]
                : viewOptions
            }
            value={activeView}
            onChange={(id) => {
              const view = EXPLORE_VIEWS.find((item) => item.id === id)
              if (view) showView({ rows: view.rows, column: view.column, measure: view.measure })
            }}
          />
        </div>
        <FieldBoard
          wells={[
            { id: "rows", label: "Rows", hint: "Drop a field here", fields: rows },
            { id: "columns", label: "Columns", hint: "Optional", fields: column ? [column] : [] },
          ]}
          unused={PIVOT_FIELDS.filter((field) => !used.includes(field))}
          onPlace={(field, well) =>
            withField((item) => placeField(item, well === "columns" ? "columns" : "rows"))(field)
          }
          onAdd={withField((field) => placeField(field, rows.length === 1 && !column ? "columns" : "rows"))}
          onRemove={withField(removeField)}
        />
      </div>
    </SectionCard>
  )
}
